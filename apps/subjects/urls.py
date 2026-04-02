from django.urls import path
from .views import (
    SubjectListView, SubjectDetailView, AllSubjectsView,
    EnrollSubjectView, UnenrollSubjectView,
    TopicDetailView, LessonDetailView, TaskCheckView,
)

urlpatterns = [
    # GET  /api/subjects/          — мои предметы (на которые подписан)
    path('',                        SubjectListView.as_view(),    name='subject-list'),
    # GET  /api/subjects/all/       — все доступные предметы
    path('all/',                    AllSubjectsView.as_view(),    name='subject-all'),
    # POST /api/subjects/enroll/    — подписаться на предметы
    path('enroll/',                 EnrollSubjectView.as_view(),  name='subject-enroll'),
    # DELETE /api/subjects/enroll/<pk>/ — отписаться
    path('enroll/<int:pk>/',        UnenrollSubjectView.as_view(), name='subject-unenroll'),
    # GET  /api/subjects/<slug>/
    path('<slug:slug>/',            SubjectDetailView.as_view(),  name='subject-detail'),
    # GET  /api/subjects/topics/<pk>/
    path('topics/<int:pk>/',        TopicDetailView.as_view(),    name='topic-detail'),
    # GET  /api/subjects/lessons/<pk>/
    path('lessons/<int:pk>/',       LessonDetailView.as_view(),   name='lesson-detail'),
    # POST /api/subjects/tasks/<pk>/check/
    path('tasks/<int:pk>/check/',   TaskCheckView.as_view(),      name='task-check'),
]