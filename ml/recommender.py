"""
ml/recommender.py

Адаптивный движок рекомендаций Квант.

Алгоритм учитывает три фактора:
  1. Прогресс по теме (0–100%)
  2. Дни с последнего повторения (spaced repetition)
  3. Точность ответов по теме (accuracy)

На основе этих факторов каждой теме назначается тип задания:
  REPEAT  — нужно повторить (прогресс низкий или давно не занимался)
  NEW     — продолжить изучение
  HARD    — вызов (почти освоено)
  REVIEW  — spaced repetition напоминание
"""
from dataclasses import dataclass
from datetime import date, datetime
from typing import List, Optional
import math


@dataclass
class TopicFeatures:
    """Входные данные по одной теме для алгоритма."""
    topic_id:       int
    topic_title:    str
    subject_name:   str
    subject_icon:   str
    progress:       int          # 0–100
    last_studied:   Optional[date]
    attempts_total: int
    attempts_correct: int
    available_lessons: List[int]  # id уроков, которые ещё не пройдены


@dataclass
class Recommendation:
    """Выходная рекомендация одного задания/урока."""
    lesson_id:    int
    topic_id:     int
    topic_title:  str
    subject_name: str
    subject_icon: str
    rec_type:     str   # REPEAT | NEW | HARD | REVIEW
    priority:     float # чем выше — тем важнее (0.0–1.0)
    reason:       str


class AdaptiveRecommender:
    """
    Класс рекомендательного движка.
    Не зависит от Django — работает с чистыми dataclass-объектами.
    Это упрощает тестирование и замену алгоритма.
    """

    # Пороги прогресса
    THRESHOLD_LOW  = 40   # < 40%  → REPEAT
    THRESHOLD_HIGH = 80   # > 80%  → HARD

    # Spaced repetition: дни до напоминания
    SPACED_DAYS = {
        (0,  40):  1,   # начинающий → напомнить завтра
        (40, 70):  3,   # средний    → через 3 дня
        (70, 100): 7,   # хороший    → через неделю
    }

    def recommend(self, features: List[TopicFeatures], n: int = 5) -> List[Recommendation]:
        """
        Основной метод: возвращает топ-N рекомендаций.

        Args:
            features: список TopicFeatures по всем доступным темам
            n:        сколько рекомендаций вернуть
        """
        recs = []

        for f in features:
            if not f.available_lessons:
                continue

            rec_type, reason, base_priority = self._classify(f)
            priority = self._score(f, base_priority)

            recs.append(Recommendation(
                lesson_id    = f.available_lessons[0],
                topic_id     = f.topic_id,
                topic_title  = f.topic_title,
                subject_name = f.subject_name,
                subject_icon = f.subject_icon,
                rec_type     = rec_type,
                priority     = priority,
                reason       = reason,
            ))

        # Сортируем по приоритету (от высокого к низкому)
        recs.sort(key=lambda r: r.priority, reverse=True)
        return recs[:n]

    def _classify(self, f: TopicFeatures):
        """Определяет тип рекомендации и базовый приоритет."""

        # Spaced repetition: давно не занимался
        days_since = self._days_since(f.last_studied)
        if f.last_studied and days_since >= self._spaced_threshold(f.progress):
            return 'REVIEW', f'Не повторял {days_since} дн. — самое время!', 0.85

        # По прогрессу
        if f.progress < self.THRESHOLD_LOW:
            return 'REPEAT', 'Нужно укрепить базу', 0.75
        elif f.progress >= self.THRESHOLD_HIGH:
            return 'HARD', 'Готов к вызову!', 0.65
        else:
            return 'NEW', 'Продолжить изучение', 0.70

    def _score(self, f: TopicFeatures, base: float) -> float:
        """
        Финальный скоринг с учётом точности ответов.
        Темы с низкой точностью получают бонус (нужна помощь).
        """
        accuracy = (f.attempts_correct / f.attempts_total
                    if f.attempts_total > 0 else 0.5)

        # Штраф за высокую точность (не нужна помощь), бонус за низкую
        accuracy_bonus = (1 - accuracy) * 0.2

        # Небольшой бонус за давность
        recency_bonus = min(0.1, self._days_since(f.last_studied) * 0.01)

        return min(1.0, base + accuracy_bonus + recency_bonus)

    @staticmethod
    def _days_since(last_studied: Optional[date]) -> int:
        if last_studied is None:
            return 999
        today = date.today()
        if isinstance(last_studied, datetime):
            last_studied = last_studied.date()
        return (today - last_studied).days

    def _spaced_threshold(self, progress: int) -> int:
        for (low, high), days in self.SPACED_DAYS.items():
            if low <= progress < high:
                return days
        return 7


# Глобальный экземпляр движка (singleton)
recommender = AdaptiveRecommender()
