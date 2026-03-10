from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display  = ('username', 'email', 'first_name', 'role', 'grade', 'streak_days', 'xp')
    list_filter   = ('role',)
    fieldsets     = UserAdmin.fieldsets + (
        ('Квант', {'fields': ('role', 'grade', 'streak_days', 'xp', 'children')}),
    )
