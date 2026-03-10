"""apps/progress/serializers.py"""
from rest_framework import serializers
from .models import UserSubjectProgress, TaskAttempt, DailyActivity


class TopicProgressSerializer(serializers.ModelSerializer):
    topic_title   = serializers.ReadOnlyField(source='topic.title')
    subject_name  = serializers.ReadOnlyField(source='topic.subject.name')
    subject_slug  = serializers.ReadOnlyField(source='topic.subject.slug')

    class Meta:
        model  = UserSubjectProgress
        fields = ('id', 'topic', 'topic_title', 'subject_name', 'subject_slug',
                  'progress', 'last_studied')
        read_only_fields = ('id',)


class TaskAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model  = TaskAttempt
        fields = ('id', 'task', 'answer', 'is_correct', 'time_spent', 'created_at')
        read_only_fields = ('id', 'is_correct', 'created_at')


class SubmitAttemptSerializer(serializers.Serializer):
    """Входящие данные при отправке ответа."""
    task_id    = serializers.IntegerField()
    answer     = serializers.ChoiceField(choices=['a', 'b', 'c', 'd'])
    time_spent = serializers.IntegerField(default=0, min_value=0)


class DailyActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model  = DailyActivity
        fields = ('date', 'tasks_completed', 'xp_earned')


class StudentStatsSerializer(serializers.Serializer):
    """Сводная статистика ученика для дашборда."""
    streak_days      = serializers.IntegerField()
    xp               = serializers.IntegerField()
    tasks_total      = serializers.IntegerField()
    accuracy_percent = serializers.FloatField()
    weekly_activity  = DailyActivitySerializer(many=True)
