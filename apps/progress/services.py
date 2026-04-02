"""
apps/progress/services.py

ProgressService — бизнес-логика обновления прогресса.
Отделена от views для чистоты архитектуры (Container/Presenter аналог на бэкенде).
"""
from django.utils import timezone
from django.db import transaction
from datetime import date, timedelta

from .models import UserSubjectProgress, DailyActivity


class ProgressService:

    XP_CORRECT   = 10   # XP за правильный ответ
    XP_WRONG     = 2    # XP за неправильный (за попытку)
    PROGRESS_STEP = 5   # +5% к теме за правильный ответ

    @classmethod
    @transaction.atomic
    def update(cls, user, task, is_correct: bool) -> int:
        """
        Обновляет прогресс по теме, XP и серию дней.
        Возвращает количество начисленного XP.
        """
        xp = cls.XP_CORRECT if is_correct else cls.XP_WRONG

        # 1. Обновить прогресс по теме
        if is_correct:
            topic = task.lesson.topic
            progress_obj, _ = UserSubjectProgress.objects.get_or_create(
                user=user, topic=topic,
                defaults={'progress': 0}
            )
            progress_obj.progress   = min(100, progress_obj.progress + cls.PROGRESS_STEP)
            progress_obj.last_studied = timezone.now()
            progress_obj.save()

        # 3. Обновить серию дней
        today = date.today()
        yesterday = today - timedelta(days=1)

        activity, created = DailyActivity.objects.get_or_create(
            user=user, date=today,
            defaults={'tasks_completed': 0, 'xp_earned': 0}
        )
        activity.tasks_completed += 1
        activity.xp_earned += xp
        activity.save()

        # Обновляем streak только если первый раз сегодня
        if created:
            had_yesterday = DailyActivity.objects.filter(
                user=user, date=yesterday, tasks_completed__gt=0
            ).exists()
            if had_yesterday:
                user.streak_days = (user.streak_days or 0) + 1
            else:
                user.streak_days = 1
            user.save(update_fields=['xp', 'streak_days', 'last_activity'])
        else:
            user.save(update_fields=['xp', 'last_activity'])

        return xp