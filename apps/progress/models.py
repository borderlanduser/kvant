"""
apps/progress/models.py
"""
from django.db import models
from django.conf import settings


class UserSubjectProgress(models.Model):
    """Прогресс ученика по конкретной теме."""
    user     = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='progress')
    topic    = models.ForeignKey('subjects.Topic', on_delete=models.CASCADE)
    progress = models.PositiveSmallIntegerField(default=0, help_text='0–100%')
    level    = models.PositiveSmallIntegerField(default=1, verbose_name='Уровень', help_text='1=базовый, 2=продвинутый, 3=эксперт')
    last_studied = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together     = ('user', 'topic')
        verbose_name        = 'Прогресс по теме'
        verbose_name_plural = 'Прогресс по темам'

    def __str__(self):
        return f'{self.user} · {self.topic.title} · Ур.{self.level} {self.progress}%'


class TaskAttempt(models.Model):
    """Попытка ответа на задание."""
    user       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='attempts')
    task       = models.ForeignKey('subjects.Task', on_delete=models.CASCADE)
    answer     = models.CharField(max_length=1)
    is_correct = models.BooleanField()
    time_spent = models.PositiveSmallIntegerField(default=0, help_text='Секунды на ответ')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name        = 'Попытка ответа'
        verbose_name_plural = 'Попытки ответов'
        ordering            = ['-created_at']

    def __str__(self):
        result = '✓' if self.is_correct else '✗'
        return f'{self.user} {result} {self.task}'


class DailyActivity(models.Model):
    """Факт занятий за конкретный день (для подсчёта серий)."""
    user            = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='daily_activity')
    date            = models.DateField()
    tasks_completed = models.PositiveSmallIntegerField(default=0)
    xp_earned       = models.PositiveSmallIntegerField(default=0)

    class Meta:
        unique_together     = ('user', 'date')
        verbose_name        = 'Активность за день'
        verbose_name_plural = 'Активность по дням'
        ordering            = ['-date']