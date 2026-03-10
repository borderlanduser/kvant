"""
apps/users/models.py

Кастомная модель пользователя.
Роли: student (ученик) и parent (родитель).
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'student', 'Ученик'
        PARENT  = 'parent',  'Родитель'

    role  = models.CharField(max_length=10, choices=Role.choices, default=Role.STUDENT)
    grade = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Класс')
    # Родитель может наблюдать за несколькими детьми
    children = models.ManyToManyField(
        'self', symmetrical=False, blank=True,
        related_name='parents', verbose_name='Дети'
    )
    streak_days = models.PositiveIntegerField(default=0, verbose_name='Серия дней')
    xp          = models.PositiveIntegerField(default=0,  verbose_name='Очки опыта')
    last_activity = models.DateField(null=True, blank=True)

    class Meta:
        verbose_name        = 'Пользователь'
        verbose_name_plural = 'Пользователи'

    def __str__(self):
        return f'{self.get_full_name() or self.username} ({self.get_role_display()})'

    @property
    def is_student(self):
        return self.role == self.Role.STUDENT

    @property
    def is_parent(self):
        return self.role == self.Role.PARENT
