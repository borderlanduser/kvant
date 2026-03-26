from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.utils import timezone
from .serializers import RegisterSerializer, UserProfileSerializer, ChildSerializer
from apps.progress.models import UserSubjectProgress, DailyActivity
from rest_framework_simplejwt.tokens import RefreshToken
User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Генерируем JWT токены сразу после регистрации
        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {'id': user.id, 'username': user.username, 'role': user.role}
        }, status=201)

class ProfileView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/users/me/ — профиль текущего пользователя."""
    serializer_class = UserProfileSerializer

    def get_object(self):
        return self.request.user


class ChildrenView(generics.ListAPIView):
    """GET /api/users/children/ — список детей родителя."""
    serializer_class = ChildSerializer

    def get_queryset(self):
        return self.request.user.children.all()

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def child_progress(request, child_id):
    """GET /api/users/children/<id>/progress/ — полный прогресс ребёнка."""
    if not request.user.children.filter(id=child_id).exists():
        return Response({'error': 'Нет доступа'}, status=403)

    child = User.objects.get(id=child_id)
    from apps.progress.models import UserSubjectProgress, DailyActivity, TaskAttempt
    from django.db.models import Count, Q

    # Прогресс по предметам и темам
    progress = UserSubjectProgress.objects.filter(
        user=child
    ).select_related('topic__subject')

    subjects_data = {}
    for p in progress:
        subj = p.topic.subject
        if subj.id not in subjects_data:
            subjects_data[subj.id] = {
                'name': subj.name, 'icon': subj.icon,
                'color': subj.color, 'topics': [], 'avg_progress': 0,
            }
        subjects_data[subj.id]['topics'].append({
            'title': p.topic.title,
            'progress': p.progress,
            'last_studied': str(p.last_studied) if p.last_studied else None,
        })

    for s in subjects_data.values():
        if s['topics']:
            s['avg_progress'] = round(
                sum(t['progress'] for t in s['topics']) / len(s['topics'])
            )

    # График активности за 14 дней
    week_ago = timezone.now().date() - timezone.timedelta(days=14)
    activity = list(DailyActivity.objects.filter(
        user=child, date__gte=week_ago
    ).order_by('date').values('date', 'tasks_completed', 'xp_earned'))

    # Последние 10 заданий
    recent_attempts = TaskAttempt.objects.filter(
        user=child
    ).select_related('task__lesson__topic__subject').order_by('-created_at')[:10]

    recent_tasks = [{
        'question':     a.task.question[:60] + '...' if len(a.task.question) > 60 else a.task.question,
        'subject':      a.task.lesson.topic.subject.name,
        'topic':        a.task.lesson.topic.title,
        'is_correct':   a.is_correct,
        'created_at':   str(a.created_at.date()),
    } for a in recent_attempts]

    # Где чаще всего ошибается
    weak_topics = TaskAttempt.objects.filter(
        user=child, is_correct=False
    ).values(
        'task__lesson__topic__title',
        'task__lesson__topic__subject__name'
    ).annotate(
        errors=Count('id')
    ).order_by('-errors')[:5]

    weak_list = [{
        'topic':   w['task__lesson__topic__title'],
        'subject': w['task__lesson__topic__subject__name'],
        'errors':  w['errors'],
    } for w in weak_topics]

    return Response({
        'child': {
            'id': child.id, 'username': child.username,
            'first_name': child.first_name, 'grade': child.grade,
            'xp': child.xp, 'streak_days': child.streak_days,
        },
        'subjects':     list(subjects_data.values()),
        'activity':     activity,
        'recent_tasks': recent_tasks,
        'weak_topics':  weak_list,
        'total_solved': sum(a['tasks_completed'] for a in activity),
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_child(request):
    """POST /api/users/add-child/ — добавить ребёнка по username."""
    username = request.data.get('username')
    if not username:
        return Response({'error': 'username обязателен'}, status=400)

    try:
        child = User.objects.get(username=username, role='student')
    except User.DoesNotExist:
        return Response({'error': 'Ученик не найден'}, status=404)

    if child == request.user:
        return Response({'error': 'Нельзя добавить себя'}, status=400)

    request.user.children.add(child)
    return Response({'ok': True, 'child': ChildSerializer(child).data})
