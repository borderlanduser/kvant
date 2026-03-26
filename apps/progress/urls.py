from django.urls import path
from .views import MyProgressView, SubmitAnswerView, StatsView, my_mistakes

urlpatterns = [
    path('',          MyProgressView.as_view(),  name='progress-list'),
    path('submit/',   SubmitAnswerView.as_view(), name='progress-submit'),
    path('stats/',    StatsView.as_view(),        name='progress-stats'),
    path('mistakes/', my_mistakes,               name='progress-mistakes'),
]