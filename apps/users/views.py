from rest_framework import generics, permissions
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserProfileSerializer, ChildSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — создать аккаунт."""
    serializer_class   = RegisterSerializer
    permission_classes = [permissions.AllowAny]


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
