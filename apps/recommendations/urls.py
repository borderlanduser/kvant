from django.urls import path
from .views import RecommendationsView

urlpatterns = [
    # GET /api/recommendations/?n=5
    path('', RecommendationsView.as_view(), name='recommendations'),
]
