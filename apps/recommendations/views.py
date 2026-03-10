"""
apps/recommendations/views.py

Связывает Django (данные из БД) с ML-движком (ml/recommender.py).
Это «Container» в нашей архитектуре — собирает данные и передаёт их алгоритму.
"""
from rest_framework import views, response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q

from apps.subjects.models import Subject, Lesson
from apps.progress.models import UserSubjectProgress, TaskAttempt
from ml.recommender import AdaptiveRecommender, TopicFeatures


class RecommendationsView(views.APIView):
    """
    GET /api/recommendations/
    Возвращает персональные рекомендации для текущего ученика.

    Query params:
      n=5  — количество рекомендаций (по умолчанию 5)
    """

    def get(self, request):
        user = request.user
        n    = int(request.query_params.get('n', 5))

        # 1. Получить весь прогресс ученика из БД
        progress_qs = UserSubjectProgress.objects.filter(
            user=user
        ).select_related('topic__subject')

        progress_map = {p.topic_id: p for p in progress_qs}

        # 2. Получить точность ответов по каждой теме
        accuracy_qs = TaskAttempt.objects.filter(user=user).values(
            'task__lesson__topic_id'
        ).annotate(
            total=Count('id'),
            correct=Count('id', filter=Q(is_correct=True))
        )
        accuracy_map = {
            row['task__lesson__topic_id']: row
            for row in accuracy_qs
        }

        # 3. Собрать TopicFeatures для каждой темы
        features = []
        for subject in Subject.objects.prefetch_related('topics__lessons'):
            for topic in subject.topics.all():
                prog = progress_map.get(topic.id)
                acc  = accuracy_map.get(topic.id, {'total': 0, 'correct': 0})

                # Доступные уроки (не завершённые)
                completed_ids = set()  # в реальности — из отдельной таблицы
                available = list(
                    topic.lessons.exclude(id__in=completed_ids).values_list('id', flat=True)
                )
                if not available:
                    continue

                features.append(TopicFeatures(
                    topic_id           = topic.id,
                    topic_title        = topic.title,
                    subject_name       = subject.name,
                    subject_icon       = subject.icon,
                    progress           = prog.progress if prog else 0,
                    last_studied       = prog.last_studied if prog else None,
                    attempts_total     = acc['total'],
                    attempts_correct   = acc['correct'],
                    available_lessons  = available,
                ))

        # 4. Запустить алгоритм
        engine = AdaptiveRecommender()
        recs   = engine.recommend(features, n=n)

        # 5. Сериализовать результат
        result = [
            {
                'lesson_id':    r.lesson_id,
                'topic_id':     r.topic_id,
                'topic_title':  r.topic_title,
                'subject_name': r.subject_name,
                'subject_icon': r.subject_icon,
                'type':         r.rec_type,
                'priority':     round(r.priority, 3),
                'reason':       r.reason,
            }
            for r in recs
        ]

        return response.Response({'recommendations': result, 'count': len(result)})
