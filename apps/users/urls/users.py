from django.urls import path
from apps.users.views import ProfileView, ChildrenView

urlpatterns = [
    # GET/PATCH /api/users/me/
    path('me/',       ProfileView.as_view(),  name='user-profile'),
    # GET /api/users/children/   — для родителя
    path('children/', ChildrenView.as_view(), name='user-children'),
]
