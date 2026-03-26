from django.urls import path
from .views import RecommendationsView, get_adaptive_task, submit_answer
from .views import RecommendationsView, get_adaptive_task, submit_answer, generate_ai_task, submit_ai_answer

urlpatterns = [
    path('',           RecommendationsView.as_view(), name='recommend'),
    path('task/',      get_adaptive_task,             name='adaptive-task'),
    path('submit/',    submit_answer,                 name='submit-answer'),
    path('ai-task/',   generate_ai_task,              name='ai-task'),
    path('submit-ai/', submit_ai_answer,              name='submit-ai'),
]