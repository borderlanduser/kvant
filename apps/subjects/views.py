from rest_framework import generics, views, response, status
from .models import Subject, Topic, Lesson, Task
from .serializers import (
    SubjectSerializer, SubjectListSerializer,
    TopicSerializer, LessonSerializer, LessonListSerializer, TaskCheckSerializer,
)


class SubjectListView(generics.ListAPIView):
    """GET /api/subjects/ — список всех предметов."""
    queryset         = Subject.objects.all()
    serializer_class = SubjectListSerializer


class SubjectDetailView(generics.RetrieveAPIView):
    """GET /api/subjects/<slug>/ — предмет со всеми темами и уроками."""
    queryset         = Subject.objects.prefetch_related('topics__lessons')
    serializer_class = SubjectSerializer
    lookup_field     = 'slug'


class TopicDetailView(generics.RetrieveAPIView):
    """GET /api/subjects/topics/<pk>/ — тема с уроками."""
    queryset         = Topic.objects.prefetch_related('lessons')
    serializer_class = TopicSerializer


class LessonDetailView(generics.RetrieveAPIView):
    """GET /api/subjects/lessons/<pk>/ — урок с заданиями."""
    queryset         = Lesson.objects.prefetch_related('tasks')
    serializer_class = LessonSerializer


class TaskCheckView(views.APIView):
    """
    POST /api/subjects/tasks/<pk>/check/
    Проверяет ответ ученика и возвращает результат.
    Не раскрывает правильный ответ до проверки.
    """
    def post(self, request, pk):
        task = generics.get_object_or_404(Task, pk=pk)
        ser  = TaskCheckSerializer(data=request.data)
        ser.is_valid(raise_exception=True)

        is_correct = ser.validated_data['answer'] == task.correct

        return response.Response({
            'correct':     is_correct,
            'right_answer': task.correct if not is_correct else None,
            'explanation': task.explanation,
        }, status=status.HTTP_200_OK)
