from django.utils import timezone
from django.db.models import Count, Q
from rest_framework import generics, views, response, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from apps.subjects.models import Task
from .models import UserSubjectProgress, TaskAttempt, DailyActivity
from .serializers import (
    TopicProgressSerializer, SubmitAttemptSerializer,
    DailyActivitySerializer, StudentStatsSerializer,
)
from .services import ProgressService



class MyProgressView(generics.ListAPIView):
    """GET /api/progress/ — весь прогресс текущего ученика."""
    serializer_class = TopicProgressSerializer

    def get_queryset(self):
        return UserSubjectProgress.objects.filter(
            user=self.request.user
        ).select_related('topic__subject')


class SubmitAnswerView(views.APIView):
    """
    POST /api/progress/submit/
    Принимает ответ, сохраняет попытку, обновляет прогресс.
    Возвращает результат + начисленный XP.
    """
    def post(self, request):
        ser = SubmitAttemptSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data

        task = generics.get_object_or_404(Task, pk=data['task_id'])
        is_correct = data['answer'] == task.correct

        # Сохранить попытку
        attempt = TaskAttempt.objects.create(
            user=request.user,
            task=task,
            answer=data['answer'],
            is_correct=is_correct,
            time_spent=data['time_spent'],
        )

        # Обновить прогресс и XP через сервис
        xp_earned = ProgressService.update(request.user, task, is_correct)

        return response.Response({
            'correct':      is_correct,
            'right_answer': task.correct,
            'explanation':  task.explanation,
            'xp_earned':    xp_earned,
        }, status=status.HTTP_200_OK)


class StatsView(views.APIView):
    """GET /api/progress/stats/ — сводная статистика ученика."""
    def get(self, request):
        from datetime import date, timedelta
        user     = request.user
        attempts = TaskAttempt.objects.filter(user=user)
        total    = attempts.count()
        correct  = attempts.filter(is_correct=True).count()
        accuracy = round(correct / total * 100, 1) if total else 0

        # Последние 7 дней (включая сегодня)
        today      = date.today()
        week_start = today - timedelta(days=6)

        DAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

        activity_qs = DailyActivity.objects.filter(
            user=user,
            date__gte=week_start,
            date__lte=today,
        )
        activity_map = {a.date: a for a in activity_qs}

        week_activity = []
        for i in range(7):
            day_date = week_start + timedelta(days=i)
            act = activity_map.get(day_date)
            weekday = day_date.weekday()  # 0=Пн, 6=Вс
            week_activity.append({
                'day':             DAYS_RU[weekday],
                'weekday':         weekday,
                'date':            str(day_date),
                'tasks_completed': act.tasks_completed if act else 0,
                'xp_earned':       act.xp_earned if act else 0,
                'is_today':        day_date == today,
            })

        weekly = DailyActivity.objects.filter(user=user, date__gte=week_start)

        data = {
            'streak_days':      user.streak_days,
            'xp':               user.xp,
            'tasks_total':      total,
            'accuracy_percent': accuracy,
            'weekly_activity':  weekly,
        }
        ser = StudentStatsSerializer(data)
        result = ser.data
        result['week_activity'] = week_activity
        result['accuracy']      = accuracy
        return response.Response(result)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_mistakes(request):
    """
    GET /api/progress/mistakes/
    Возвращает задания где ученик ошибался + объяснение.
    """
    user = request.user

    # Находим задания где были ошибки
    wrong_attempts = TaskAttempt.objects.filter(
        user=user, is_correct=False
    ).select_related(
        'task__lesson__topic__subject'
    ).order_by('-created_at')

    # Группируем по заданию — берём только уникальные
    seen = set()
    mistakes = []
    for attempt in wrong_attempts:
        task = attempt.task
        if task.id in seen:
            continue
        seen.add(task.id)

        solved_correctly = TaskAttempt.objects.filter(
            user=user,
            task__lesson__topic=task.lesson.topic,
            is_correct=True,
            created_at__gt=attempt.created_at,
        ).exists()

        mistakes.append({
            'task_id':        task.id,
            'question':       task.question,
            'my_answer':      attempt.answer,
            'correct_answer': task.correct,
            'explanation':    task.explanation,
            'subject':        task.lesson.topic.subject.name,
            'subject_icon':   task.lesson.topic.subject.icon,
            'topic':          task.lesson.topic.title,
            'topic_id':       task.lesson.topic.id,
            'lesson_title':   task.lesson.title,
            'video_url':      task.lesson.video_embed_url,
            'theory':         task.lesson.theory,
            'solved_after':   solved_correctly,
            'date':           str(attempt.created_at.date()),
            'options': {
                'a': task.answer_a,
                'b': task.answer_b,
                'c': task.answer_c,
                'd': task.answer_d,
            }
        })

    return response.Response({
        'mistakes': mistakes,
        'total':    len(mistakes),
        'unsolved': len([m for m in mistakes if not m['solved_after']]),
    })