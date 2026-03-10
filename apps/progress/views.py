from django.utils import timezone
from django.db.models import Count, Q
from rest_framework import generics, views, response, status
from rest_framework.permissions import IsAuthenticated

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
        user = request.user
        attempts = TaskAttempt.objects.filter(user=user)
        total    = attempts.count()
        correct  = attempts.filter(is_correct=True).count()
        accuracy = round(correct / total * 100, 1) if total else 0

        # Активность за последние 7 дней
        from datetime import date, timedelta
        week_start = date.today() - timedelta(days=6)
        weekly = DailyActivity.objects.filter(user=user, date__gte=week_start)

        data = {
            'streak_days':      user.streak_days,
            'xp':               user.xp,
            'tasks_total':      total,
            'accuracy_percent': accuracy,
            'weekly_activity':  weekly,
        }
        return response.Response(StudentStatsSerializer(data).data)
