from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ('username', 'email', 'first_name', 'password', 'password2', 'role', 'grade')

    def validate(self, data):
        if data['password'] != data.pop('password2'):
            raise serializers.ValidationError({'password': 'Пароли не совпадают.'})
        return data

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name',
                  'role', 'grade', 'streak_days', 'xp', 'last_activity')
        read_only_fields = ('id', 'streak_days', 'xp', 'last_activity')


class ChildSerializer(serializers.ModelSerializer):
    """Краткая информация о ребёнке для кабинета родителя."""
    class Meta:
        model  = User
        fields = ('id', 'first_name', 'username', 'grade', 'streak_days', 'xp')
