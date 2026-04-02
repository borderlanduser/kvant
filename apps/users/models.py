"""
apps/users/models.py
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
import random
import string


def generate_invite_code():
    """Генерирует уникальный 6-значный код приглашения."""
    return ''.join(random.choices(string.digits, k=6))


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'student', 'Ученик'
        PARENT  = 'parent',  'Родитель'

    role  = models.CharField(max_length=10, choices=Role.choices, default=Role.STUDENT)
    grade = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Класс')
    children = models.ManyToManyField(
        'self', symmetrical=False, blank=True,
        related_name='parents', verbose_name='Дети'
    )
    streak_days   = models.PositiveIntegerField(default=0, verbose_name='Серия дней')
    xp            = models.PositiveIntegerField(default=0, verbose_name='Очки опыта')
    last_activity = models.DateField(null=True, blank=True)
    # Код приглашения для родителя
    invite_code   = models.CharField(
        max_length=6, unique=True, blank=True,
        verbose_name='Код приглашения',
        help_text='6-значный код для добавления родителем'
    )

    class Meta:
        verbose_name        = 'Пользователь'
        verbose_name_plural = 'Пользователи'

    def save(self, *args, **kwargs):
        # Генерируем код при создании если его нет
        if not self.invite_code:
            code = generate_invite_code()
            while User.objects.filter(invite_code=code).exists():
                code = generate_invite_code()
            self.invite_code = code
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.get_full_name() or self.username} ({self.get_role_display()})'

    @property
    def is_student(self):
        return self.role == self.Role.STUDENT

    @property
    def is_parent(self):
        return self.role == self.Role.PARENT