from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from apps.users.views import RegisterView

urlpatterns = [
    # POST /api/auth/register/
    path('register/', RegisterView.as_view(), name='auth-register'),
    # POST /api/auth/login/      → access + refresh токены
    path('login/',    TokenObtainPairView.as_view(), name='auth-login'),
    # POST /api/auth/refresh/    → обновить access токен
    path('refresh/',  TokenRefreshView.as_view(),    name='auth-refresh'),
]
