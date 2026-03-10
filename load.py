import django
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edubot.settings.development')
django.setup()

from apps.subjects.models import Subject, Topic, Lesson, Task

Subject.objects.all().delete()

SUBJECTS = [
    {
        'slug': 'math', 'name': 'Математика', 'icon': '🔢', 'color': '#FFA45B', 'order': 1,
        'topics': [
            {
                'title': 'Дроби', 'order': 1,
                'lessons': [
                    {
                        'title': 'Что такое дробь?', 'duration_min': 8, 'xp_reward': 30, 'difficulty': 2,
                        'video_source': 'youtube', 'video_id': 'HkfgSHsHCKo',
                        'theory': 'Дробь — это запись вида a/b, где a — числитель, b — знаменатель.',
                        'tasks': [
                            {'q': 'Сколько четвертей в целом?', 'a': '2', 'b': '3', 'c': '4', 'd': '8', 'correct': 'c', 'exp': '1 = 4/4'},
                            {'q': 'Числитель дроби 3/7 равен:', 'a': '7', 'b': '3', 'c': '10', 'd': '4', 'correct': 'b', 'exp': 'Числитель — верхнее число, 3'},
                        ]
                    },
                    {
                        'title': 'Сложение дробей', 'duration_min': 10, 'xp_reward': 40, 'difficulty': 3,
                        'video_source': 'youtube', 'video_id': 'uMp8dMaRlGg',
                        'theory': 'Дроби с одинаковыми знаменателями: a/c + b/c = (a+b)/c.',
                        'tasks': [
                            {'q': '1/4 + 2/4 = ?', 'a': '3/8', 'b': '3/4', 'c': '1/2', 'd': '2/4', 'correct': 'b', 'exp': '(1+2)/4 = 3/4'},
                        ]
                    },
                ]
            },
            {
                'title': 'Уравнения', 'order': 2, 'required_progress': 50,
                'lessons': [
                    {
                        'title': 'Линейные уравнения', 'duration_min': 12, 'xp_reward': 50, 'difficulty': 3,
                        'video_source': 'youtube', 'video_id': 'l3XzepN03KQ',
                        'theory': 'Линейное уравнение: ax + b = c.',
                        'tasks': [
                            {'q': 'Реши: 2x + 7 = 19', 'a': 'x = 4', 'b': 'x = 6', 'c': 'x = 8', 'd': 'x = 12', 'correct': 'b', 'exp': '2x = 12, x = 6'},
                            {'q': 'Реши: 3x - 6 = 9', 'a': 'x = 1', 'b': 'x = 3', 'c': 'x = 5', 'd': 'x = 7', 'correct': 'c', 'exp': '3x = 15, x = 5'},
                        ]
                    },
                ]
            },
        ]
    },
    {
        'slug': 'russian', 'name': 'Русский язык', 'icon': '📖', 'color': '#5bbbd9', 'order': 2,
        'topics': [
            {
                'title': 'Приставки', 'order': 1,
                'lessons': [
                    {
                        'title': 'Приставки на з/с', 'duration_min': 9, 'xp_reward': 35, 'difficulty': 3,
                        'video_source': 'youtube', 'video_id': 'OuZiUMVIcFk',
                        'theory': 'Приставки раз-/рас-, без-/бес- пишутся с З перед звонкими и С перед глухими.',
                        'tasks': [
                            {'q': 'Ра__бить: з или с?', 'a': 'разбить', 'b': 'расбить', 'c': 'разьбить', 'd': 'расьбить', 'correct': 'a', 'exp': 'Б — звонкая, значит раз-'},
                        ]
                    },
                ]
            },
        ]
    },
    {
        'slug': 'biology', 'name': 'Биология', 'icon': '🧬', 'color': '#51C878', 'order': 3,
        'topics': [
            {
                'title': 'Клеточное строение', 'order': 1,
                'lessons': [
                    {
                        'title': 'Строение клетки', 'duration_min': 10, 'xp_reward': 40, 'difficulty': 3,
                        'video_source': 'youtube', 'video_id': 'URUJD5NEXC8',
                        'theory': 'Клетка — основная структурная единица живого.',
                        'tasks': [
                            {'q': 'Чего нет в животной клетке?', 'a': 'Ядра', 'b': 'Клеточной стенки', 'c': 'Митохондрий', 'd': 'Мембраны', 'correct': 'b', 'exp': 'Клеточная стенка только у растений'},
                        ]
                    },
                ]
            },
        ]
    },
]

for subj_data in SUBJECTS:
    topics_data = subj_data.pop('topics')
    subj = Subject.objects.create(**subj_data)
    print(f'  Создан предмет: {subj.name}')
    for topic_data in topics_data:
        lessons_data = topic_data.pop('lessons')
        topic = Topic.objects.create(subject=subj, **topic_data)
        for lesson_data in lessons_data:
            tasks_data = lesson_data.pop('tasks')
            lesson = Lesson.objects.create(topic=topic, **lesson_data)
            for i, t in enumerate(tasks_data):
                Task.objects.create(
                    lesson=lesson, order=i,
                    question=t['q'],
                    answer_a=t['a'], answer_b=t['b'],
                    answer_c=t['c'], answer_d=t['d'],
                    correct=t['correct'],
                    explanation=t.get('exp', ''),
                )

print('Готово! База заполнена.')