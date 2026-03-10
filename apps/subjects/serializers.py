from rest_framework import serializers
from .models import Subject, Topic, Lesson, Task


class TaskSerializer(serializers.ModelSerializer):
    answers = serializers.SerializerMethodField()

    class Meta:
        model  = Task
        fields = ('id', 'question', 'answers', 'explanation', 'order')

    def get_answers(self, obj):
        return [
            {'id': 'a', 'text': obj.answer_a},
            {'id': 'b', 'text': obj.answer_b},
            {'id': 'c', 'text': obj.answer_c},
            {'id': 'd', 'text': obj.answer_d},
        ]


class TaskCheckSerializer(serializers.Serializer):
    """Для проверки ответа ученика."""
    answer = serializers.ChoiceField(choices=['a', 'b', 'c', 'd'])


class LessonSerializer(serializers.ModelSerializer):
    tasks         = TaskSerializer(many=True, read_only=True)
    video_embed   = serializers.ReadOnlyField(source='video_embed_url')
    tasks_count   = serializers.SerializerMethodField()

    class Meta:
        model  = Lesson
        fields = ('id', 'title', 'theory', 'video_source', 'video_id',
                  'video_embed', 'duration_min', 'xp_reward', 'difficulty',
                  'order', 'tasks', 'tasks_count')

    def get_tasks_count(self, obj):
        return obj.tasks.count()


class LessonListSerializer(serializers.ModelSerializer):
    """Краткий список уроков (без заданий)."""
    tasks_count = serializers.SerializerMethodField()

    class Meta:
        model  = Lesson
        fields = ('id', 'title', 'duration_min', 'xp_reward', 'difficulty', 'order', 'tasks_count')

    def get_tasks_count(self, obj):
        return obj.tasks.count()


class TopicSerializer(serializers.ModelSerializer):
    lessons      = LessonListSerializer(many=True, read_only=True)
    lessons_count = serializers.SerializerMethodField()

    class Meta:
        model  = Topic
        fields = ('id', 'title', 'order', 'required_progress', 'lessons', 'lessons_count')

    def get_lessons_count(self, obj):
        return obj.lessons.count()


class SubjectSerializer(serializers.ModelSerializer):
    topics       = TopicSerializer(many=True, read_only=True)
    topics_count = serializers.SerializerMethodField()

    class Meta:
        model  = Subject
        fields = ('id', 'slug', 'name', 'icon', 'color', 'order', 'topics', 'topics_count')

    def get_topics_count(self, obj):
        return obj.topics.count()


class SubjectListSerializer(serializers.ModelSerializer):
    """Краткий список предметов (без тем)."""
    class Meta:
        model  = Subject
        fields = ('id', 'slug', 'name', 'icon', 'color', 'order')
