"""
EduBot — Главный роутер URL.

API структура:
  /api/auth/          — регистрация, логин, токены
  /api/users/         — профили пользователей
  /api/subjects/      — предметы, темы, уроки, задания
  /api/progress/      — прогресс ученика
  /api/recommendations/ — адаптивные рекомендации
  /admin/             — Django admin
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth (JWT)
    path('api/auth/', include('apps.users.urls.auth')),

    # API endpoints
    path('api/users/',           include('apps.users.urls.users')),
    path('api/subjects/',        include('apps.subjects.urls')),
    path('api/progress/',        include('apps.progress.urls')),
    path('api/recommendations/', include('apps.recommendations.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
