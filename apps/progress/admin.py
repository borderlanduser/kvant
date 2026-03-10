from django.contrib import admin
from .models import UserSubjectProgress, TaskAttempt, DailyActivity


@admin.register(UserSubjectProgress)
class ProgressAdmin(admin.ModelAdmin):
    list_display = ('user', 'topic', 'progress', 'last_studied')
    list_filter  = ('topic__subject',)


@admin.register(TaskAttempt)
class AttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'task', 'answer', 'is_correct', 'time_spent', 'created_at')
    list_filter  = ('is_correct',)


@admin.register(DailyActivity)
class DailyActivityAdmin(admin.ModelAdmin):
    list_display = ('user', 'date', 'tasks_completed', 'xp_earned')
