"""
apps/subjects/models.py

Иерархия учебного контента:
  Subject (предмет)
    └── Topic (тема)
          └── Lesson (урок: видео + теория)
                └── Task (задание с вариантами ответов)
"""
from django.db import models
from django.conf import settings


class Subject(models.Model):
    """Учебный предмет (Математика, Русский язык и т.д.)"""
    slug  = models.SlugField(unique=True)
    name  = models.CharField(max_length=100)
    icon  = models.CharField(max_length=10, default='📚')
    color = models.CharField(max_length=20, default='#FFA45B')
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        verbose_name        = 'Предмет'
        verbose_name_plural = 'Предметы'
        ordering            = ['order']

    def __str__(self):
        return self.name


class Topic(models.Model):
    """Тема внутри предмета."""
    subject     = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topics')
    title       = models.CharField(max_length=200)
    order       = models.PositiveSmallIntegerField(default=0)
    # Тема открывается только после освоения предыдущей
    required_progress = models.PositiveSmallIntegerField(
        default=0, help_text='Минимальный прогресс предыдущей темы для разблокировки'
    )

    class Meta:
        verbose_name        = 'Тема'
        verbose_name_plural = 'Темы'
        ordering            = ['order']

    def __str__(self):
        return f'{self.subject.name} → {self.title}'


class Lesson(models.Model):
    """Урок: видео + теория."""
    class VideoSource(models.TextChoices):
        YOUTUBE = 'youtube', 'YouTube'
        RUTUBE  = 'rutube',  'RuTube'

    topic        = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='lessons')
    title        = models.CharField(max_length=200)
    theory       = models.TextField(help_text='Краткая теория (markdown)')
    video_source = models.CharField(max_length=10, choices=VideoSource.choices, default=VideoSource.YOUTUBE)
    video_id     = models.CharField(max_length=50, help_text='ID видео на платформе')
    duration_min = models.PositiveSmallIntegerField(default=10, verbose_name='Длительность (мин)')
    xp_reward    = models.PositiveSmallIntegerField(default=30, verbose_name='XP за урок')
    order        = models.PositiveSmallIntegerField(default=0)
    # Сложность: 1-5, используется адаптивным алгоритмом
    difficulty   = models.PositiveSmallIntegerField(default=3)

    class Meta:
        verbose_name        = 'Урок'
        verbose_name_plural = 'Уроки'
        ordering            = ['order']

    def __str__(self):
        return f'{self.topic} → {self.title}'

    @property
    def video_embed_url(self):
        if self.video_source == self.VideoSource.YOUTUBE:
            return f'https://www.youtube.com/embed/{self.video_id}?rel=0'
        return f'https://rutube.ru/play/embed/{self.video_id}'


class UserSubject(models.Model):
    """Подписка ученика на предмет."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='user_subjects')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='enrolled_users')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name        = 'Подписка на предмет'
        verbose_name_plural = 'Подписки на предметы'
        unique_together     = ('user', 'subject')

    def __str__(self):
        return f'{self.user.username} → {self.subject.name}'


class Task(models.Model):
    """Задание с четырьмя вариантами ответа."""
    lesson       = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name='tasks')
    question     = models.TextField()
    answer_a     = models.CharField(max_length=300)
    answer_b     = models.CharField(max_length=300)
    answer_c     = models.CharField(max_length=300)
    answer_d     = models.CharField(max_length=300)
    correct      = models.CharField(
        max_length=1,
        choices=[('a','A'),('b','B'),('c','C'),('d','D')],
    )
    explanation  = models.TextField(blank=True, help_text='Объяснение правильного ответа')
    order        = models.PositiveSmallIntegerField(default=0)

    class Meta:
        verbose_name        = 'Задание'
        verbose_name_plural = 'Задания'
        ordering            = ['order']

    def __str__(self):
        return f'{self.lesson.title} — {self.question[:60]}'