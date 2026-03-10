from django.contrib import admin
from .models import Subject, Topic, Lesson, Task


class TaskInline(admin.TabularInline):
    model  = Task
    extra  = 1
    fields = ('question', 'answer_a', 'answer_b', 'answer_c', 'answer_d', 'correct', 'explanation')


class LessonInline(admin.TabularInline):
    model  = Lesson
    extra  = 0
    fields = ('title', 'video_source', 'video_id', 'duration_min', 'xp_reward', 'difficulty', 'order')


class TopicInline(admin.TabularInline):
    model  = Topic
    extra  = 0
    fields = ('title', 'order', 'required_progress')


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display        = ('icon', 'name', 'slug', 'order')
    prepopulated_fields = {'slug': ('name',)}
    inlines             = [TopicInline]


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'order', 'required_progress')
    list_filter  = ('subject',)
    inlines      = [LessonInline]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'topic', 'video_source', 'duration_min', 'xp_reward', 'difficulty')
    list_filter  = ('topic__subject', 'video_source')
    inlines      = [TaskInline]


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('question', 'lesson', 'correct')
    list_filter  = ('lesson__topic__subject',)
