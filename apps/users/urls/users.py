from django.urls import path
from apps.users.views import ProfileView, ChildrenView, child_progress, add_child, my_invite_code, regenerate_invite_code

urlpatterns = [
    path('me/',                                   ProfileView.as_view(),    name='user-profile'),
    path('children/',                             ChildrenView.as_view(),   name='user-children'),
    path('children/<int:child_id>/progress/',     child_progress,           name='child-progress'),
    path('add-child/',                            add_child,                name='add-child'),
    path('invite-code/',                          my_invite_code,           name='invite-code'),
    path('invite-code/regenerate/',               regenerate_invite_code,   name='invite-code-regenerate'),
]