from django.urls import path
from apps.users.views import ProfileView, ChildrenView, child_progress, add_child

urlpatterns = [
    path('me/',                              ProfileView.as_view(),  name='user-profile'),
    path('children/',                        ChildrenView.as_view(), name='user-children'),
    path('children/<int:child_id>/progress/', child_progress,        name='child-progress'),
    path('add-child/',                       add_child,              name='add-child'),
]