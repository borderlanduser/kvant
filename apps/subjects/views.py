from rest_framework import generics, views, response, status
from rest_framework.permissions import IsAuthenticated
from .models import Subject, Topic, Lesson, Task, UserSubject
from .serializers import (
    SubjectSerializer, SubjectListSerializer,
    TopicSerializer, LessonSerializer, LessonListSerializer, TaskCheckSerializer,
)


class SubjectListView(generics.ListAPIView):
    """GET /api/subjects/ — предметы текущего ученика (на которые подписан)."""
    serializer_class = SubjectSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            enrolled_ids = UserSubject.objects.filter(user=user).values_list('subject_id', flat=True)
            # Всегда фильтруем — если не подписан, возвращаем пустой список
            return Subject.objects.filter(id__in=enrolled_ids).prefetch_related('topics__lessons')
        return Subject.objects.none()


class AllSubjectsView(generics.ListAPIView):
    """GET /api/subjects/all/ — все доступные предметы (для выбора)."""
    queryset         = Subject.objects.all()
    serializer_class = SubjectListSerializer


class EnrollSubjectView(views.APIView):
    """POST /api/subjects/enroll/ — подписать ученика на предметы."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        subject_ids = request.data.get('subject_ids', [])
        if not isinstance(subject_ids, list):
            return response.Response({'error': 'subject_ids must be a list'}, status=400)

        subjects = Subject.objects.filter(id__in=subject_ids)
        enrolled = []
        for subj in subjects:
            obj, created = UserSubject.objects.get_or_create(user=request.user, subject=subj)
            if created:
                enrolled.append(subj.name)

        return response.Response({
            'enrolled': enrolled,
            'total': UserSubject.objects.filter(user=request.user).count(),
        })


class UnenrollSubjectView(views.APIView):
    """DELETE /api/subjects/enroll/<pk>/ — отписать от предмета."""
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        deleted, _ = UserSubject.objects.filter(user=request.user, subject_id=pk).delete()
        return response.Response({'removed': deleted > 0})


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