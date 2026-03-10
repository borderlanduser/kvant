from django.urls import path
from .views import MyProgressView, SubmitAnswerView, StatsView

urlpatterns = [
    path('',        MyProgressView.as_view(),  name='progress-list'),
    path('submit/', SubmitAnswerView.as_view(), name='progress-submit'),
    path('stats/',  StatsView.as_view(),        name='progress-stats'),
]
