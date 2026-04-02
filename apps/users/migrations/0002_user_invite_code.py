from django.db import migrations, models
import random
import string


def generate_unique_codes(apps, schema_editor):
    User = apps.get_model('users', 'User')
    used = set()
    for user in User.objects.all():
        while True:
            code = ''.join(random.choices(string.digits, k=6))
            if code not in used:
                used.add(code)
                user.invite_code = code
                user.save(update_fields=['invite_code'])
                break


class Migration(migrations.Migration):

    dependencies = [
        ('users', '0001_initial'),
    ]

    operations = [
        # Сначала добавляем поле БЕЗ unique и с дефолтом
        migrations.AddField(
            model_name='user',
            name='invite_code',
            field=models.CharField(blank=True, default='', max_length=6, verbose_name='Код приглашения'),
        ),
        # Заполняем уникальными кодами
        migrations.RunPython(generate_unique_codes, migrations.RunPython.noop),
        # Теперь добавляем unique constraint
        migrations.AlterField(
            model_name='user',
            name='invite_code',
            field=models.CharField(blank=True, max_length=6, unique=True, verbose_name='Код приглашения'),
        ),
    ]