"""
apps/recommendations/views.py
Адаптивная система: рекомендации + генерация заданий + обратная связь по ошибкам.
"""
from rest_framework import views, response, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from django.utils import timezone

from apps.subjects.models import Subject, Topic, Lesson, Task
from apps.progress.models import UserSubjectProgress, TaskAttempt, DailyActivity
from ml.recommender import AdaptiveRecommender, TopicFeatures
from .yandex_generator import generate_task as yandex_generate
from apps.subjects.models import Task as SubjectTask


def _db_task_response(user, topic):
    """Возвращает адаптивное задание из БД (fallback для YandexGPT)."""
    correct_ids = set(TaskAttempt.objects.filter(user=user, is_correct=True).values_list('task_id', flat=True))
    wrong_ids   = set(TaskAttempt.objects.filter(user=user, is_correct=False).values_list('task_id', flat=True))
    all_tasks   = list(Task.objects.filter(lesson__topic=topic).select_related('lesson'))

    if not all_tasks:
        return response.Response({'error': 'Нет заданий по этой теме'}, status=404)

    repeat = [t for t in all_tasks if t.id in wrong_ids]
    new    = [t for t in all_tasks if t.id not in correct_ids and t.id not in wrong_ids]
    done   = [t for t in all_tasks if t.id in correct_ids]
    task   = (repeat or new or done)[0]
    lesson = task.lesson

    return response.Response({
        'question':      task.question,
        'options':       {'a': task.answer_a, 'b': task.answer_b, 'c': task.answer_c, 'd': task.answer_d},
        'correct_index': task.correct,
        'explanation':   task.explanation,
        'hint':          '',
        'real_task_id':  task.id,
        'topic_id':      topic.id,
        'topic_title':   topic.title,
        'source':        'database',
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def generate_ai_task(request):
    """GET /api/recommendations/ai-task/?topic_id=1"""
    topic_id = request.query_params.get('topic_id')
    if not topic_id:
        return response.Response({'error': 'topic_id обязателен'}, status=400)

    try:
        topic = Topic.objects.get(id=topic_id)
    except Topic.DoesNotExist:
        return response.Response({'error': 'Тема не найдена'}, status=404)

    try:
        prog = UserSubjectProgress.objects.get(user=request.user, topic=topic)
        progress_pct = prog.progress
        topic_level  = prog.level
    except UserSubjectProgress.DoesNotExist:
        progress_pct = 0
        topic_level  = 1

    # Тип задания зависит от прогресса И уровня
    if topic_level >= 3:
        rec_type = 'HARD'
    elif topic_level == 2:
        rec_type = 'NEW' if progress_pct < 60 else 'HARD'
    elif progress_pct < 40:
        rec_type = 'REPEAT'
    elif progress_pct >= 80:
        rec_type = 'HARD'
    else:
        rec_type = 'NEW'

    grade = getattr(request.user, 'grade', 7) or 7

    try:
        exclude_raw = request.query_params.get('exclude', '')
        exclude = exclude_raw.split('|||') if exclude_raw else []

        task_data = yandex_generate(
            topic_title=topic.title,
            subject_name=topic.subject.name,
            rec_type=rec_type,
            grade=grade,
            exclude=exclude,
        )

        lesson = Lesson.objects.filter(topic=topic).first()
        if lesson:
            ai_task = Task.objects.create(
                lesson=lesson,
                question=task_data['question'],
                answer_a=task_data['options']['a'],
                answer_b=task_data['options']['b'],
                answer_c=task_data['options']['c'],
                answer_d=task_data['options']['d'],
                correct=task_data['correct_index'],
                explanation=task_data['explanation'],
            )
            task_data['real_task_id'] = ai_task.id

        task_data['topic_id']    = topic.id
        task_data['topic_title'] = topic.title
        task_data['rec_type']    = rec_type
        task_data['source']      = 'yandex_gpt'
        return response.Response(task_data)

    except Exception:
        return _db_task_response(request.user, topic)


class RecommendationsView(views.APIView):
    """GET /api/recommendations/ — персональные рекомендации."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        n    = int(request.query_params.get('n', 5))

        progress_qs  = UserSubjectProgress.objects.filter(user=user).select_related('topic__subject')
        progress_map = {p.topic_id: p for p in progress_qs}

        accuracy_qs = TaskAttempt.objects.filter(user=user).values(
            'task__lesson__topic_id'
        ).annotate(
            total=Count('id'),
            correct=Count('id', filter=Q(is_correct=True))
        )
        accuracy_map = {row['task__lesson__topic_id']: row for row in accuracy_qs}

        features = []
        for subject in Subject.objects.prefetch_related('topics__lessons'):
            for topic in subject.topics.all():
                prog = progress_map.get(topic.id)
                acc  = accuracy_map.get(topic.id, {'total': 0, 'correct': 0})
                available = list(topic.lessons.values_list('id', flat=True))
                if not available:
                    continue
                features.append(TopicFeatures(
                    topic_id          = topic.id,
                    topic_title       = topic.title,
                    subject_name      = subject.name,
                    subject_icon      = subject.icon,
                    progress          = prog.progress if prog else 0,
                    last_studied      = prog.last_studied if prog else None,
                    attempts_total    = acc['total'],
                    attempts_correct  = acc['correct'],
                    available_lessons = available,
                ))

        engine = AdaptiveRecommender()
        recs   = engine.recommend(features, n=n)

        result = []
        for r in recs:
            try:
                lesson = Lesson.objects.get(id=r.lesson_id)
                video_url = lesson.video_embed_url
                lesson_title = lesson.title
            except Lesson.DoesNotExist:
                video_url = ''
                lesson_title = ''

            result.append({
                'lesson_id':    r.lesson_id,
                'lesson_title': lesson_title,
                'topic_id':     r.topic_id,
                'topic_title':  r.topic_title,
                'subject_name': r.subject_name,
                'subject_icon': r.subject_icon,
                'type':         r.rec_type,
                'priority':     round(r.priority, 3),
                'reason':       r.reason,
                'video_url':    video_url,
            })

        return response.Response({'recommendations': result, 'count': len(result)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_adaptive_task(request):
    """GET /api/recommendations/task/?topic_id=1"""
    topic_id = request.query_params.get('topic_id')
    if not topic_id:
        return response.Response({'error': 'topic_id обязателен'}, status=400)

    user = request.user

    try:
        topic = Topic.objects.get(id=topic_id)
    except Topic.DoesNotExist:
        return response.Response({'error': 'Тема не найдена'}, status=404)

    correct_task_ids = set(TaskAttempt.objects.filter(user=user, is_correct=True).values_list('task_id', flat=True))
    wrong_task_ids   = set(TaskAttempt.objects.filter(user=user, is_correct=False).values_list('task_id', flat=True))
    all_tasks = Task.objects.filter(lesson__topic=topic).select_related('lesson')

    if not all_tasks.exists():
        return response.Response({'error': 'Нет заданий по этой теме'}, status=404)

    repeat_tasks = [t for t in all_tasks if t.id in wrong_task_ids]
    new_tasks    = [t for t in all_tasks if t.id not in correct_task_ids and t.id not in wrong_task_ids]
    done_tasks   = [t for t in all_tasks if t.id in correct_task_ids]

    if repeat_tasks:
        task = repeat_tasks[0]; task_source = 'repeat'
    elif new_tasks:
        task = new_tasks[0];    task_source = 'new'
    else:
        task = done_tasks[0];   task_source = 'review'

    lesson = task.lesson

    return response.Response({
        'task': {
            'id': task.id, 'question': task.question,
            'options': {'a': task.answer_a, 'b': task.answer_b, 'c': task.answer_c, 'd': task.answer_d},
            'xp_reward': lesson.xp_reward, 'difficulty': lesson.difficulty,
        },
        'lesson': {'id': lesson.id, 'title': lesson.title, 'theory': lesson.theory, 'video_url': lesson.video_embed_url},
        'topic':  {'id': topic.id, 'title': topic.title},
        'task_source': task_source,
        'reason': {'repeat': '⚠️ Повторим ошибку!', 'new': '🆕 Новое задание', 'review': '🔄 Повторение'}[task_source],
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_ai_answer(request):
    """POST /api/recommendations/submit-ai/"""
    topic_id   = request.data.get('topic_id')
    is_correct = request.data.get('is_correct', False)
    question   = request.data.get('question', '')
    task_id    = request.data.get('task_id')

    if not topic_id:
        return response.Response({'error': 'topic_id обязателен'}, status=400)

    try:
        topic = Topic.objects.get(id=topic_id)
    except Topic.DoesNotExist:
        return response.Response({'error': 'Тема не найдена'}, status=404)

    user    = request.user
    xp_earn = 10 if is_correct else 0

    # Обновляем прогресс по теме
    prog, _ = UserSubjectProgress.objects.get_or_create(
        user=user, topic=topic, defaults={'progress': 0, 'level': 1}
    )
    level_up = False
    if is_correct:
        prog.progress = min(100, prog.progress + 5)
        # Если достигли 100% — повышаем уровень и сбрасываем прогресс
        if prog.progress >= 100:
            prog.level    = prog.level + 1
            prog.progress = 0
            level_up      = True
            xp_earn       = 30  # бонус за уровень
    else:
        prog.progress = max(0, prog.progress - 2)
    prog.last_studied = timezone.now()
    prog.save()

    # Начисляем XP только за правильный ответ
    if is_correct:
        user.xp += xp_earn
        user.save(update_fields=['xp'])

    # Дневная активность — считаем ТОЛЬКО правильные ответы
    today = timezone.now().date()
    daily, created = DailyActivity.objects.get_or_create(
        user=user, date=today, defaults={'tasks_completed': 0, 'xp_earned': 0}
    )
    if is_correct:
        daily.tasks_completed += 1
        daily.xp_earned += xp_earn
        daily.save()

    # Обновляем streak только при первом правильном ответе за день
    if is_correct and created:
        yesterday = today - timezone.timedelta(days=1)
        had_yesterday = DailyActivity.objects.filter(
            user=user, date=yesterday, tasks_completed__gt=0
        ).exists()
        user.streak_days = (user.streak_days or 0) + 1 if had_yesterday else 1
        user.save(update_fields=['streak_days'])

    # Сохраняем попытку для "Мои ошибки"
    if task_id:
        try:
            task_obj = SubjectTask.objects.get(id=task_id)
            TaskAttempt.objects.create(
                user=user, task=task_obj,
                answer=task_obj.correct if is_correct else 'b',
                is_correct=is_correct, time_spent=0,
            )
        except Exception:
            pass

    return response.Response({
        'is_correct':   is_correct,
        'xp_earned':    xp_earn,
        'progress_now': prog.progress,
        'level':        prog.level,
        'level_up':     level_up,
        'streak':       user.streak_days,
        'total_xp':     user.xp,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_answer(request):
    """POST /api/recommendations/submit/"""
    task_id    = request.data.get('task_id')
    answer     = request.data.get('answer', '').lower()
    time_spent = request.data.get('time_spent', 0)

    if not task_id or not answer:
        return response.Response({'error': 'task_id и answer обязательны'}, status=400)

    try:
        task = Task.objects.select_related('lesson__topic__subject').get(id=task_id)
    except Task.DoesNotExist:
        return response.Response({'error': 'Задание не найдено'}, status=404)

    user       = request.user
    is_correct = (answer == task.correct)

    TaskAttempt.objects.create(
        user=user, task=task, answer=answer,
        is_correct=is_correct, time_spent=time_spent,
    )

    topic   = task.lesson.topic
    subject = topic.subject
    prog, _ = UserSubjectProgress.objects.get_or_create(user=user, topic=topic, defaults={'progress': 0})

    if is_correct:
        prog.progress     = min(100, prog.progress + 5)
        prog.last_studied = timezone.now()
        prog.save()
        user.xp += task.lesson.xp_reward
        user.save(update_fields=['xp'])
    else:
        prog.progress = max(0, prog.progress - 2)
        prog.last_studied = timezone.now()
        prog.save()

    # Дневная активность — только правильные
    today = timezone.now().date()
    daily, _ = DailyActivity.objects.get_or_create(
        user=user, date=today, defaults={'tasks_completed': 0, 'xp_earned': 0}
    )
    if is_correct:
        daily.tasks_completed += 1
        daily.xp_earned += task.lesson.xp_reward
        daily.save()

    result = {
        'is_correct':     is_correct,
        'correct_answer': task.correct,
        'explanation':    task.explanation,
        'xp_earned':      task.lesson.xp_reward if is_correct else 0,
        'progress_now':   prog.progress,
    }

    if not is_correct:
        lesson = task.lesson
        result['error_help'] = {
            'message':   f'Посмотри урок «{lesson.title}» — там всё объясняется.',
            'video_url': lesson.video_embed_url,
            'theory':    lesson.theory,
            'topic':     topic.title,
            'subject':   subject.name,
        }

    return response.Response(result)