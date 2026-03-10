"""
apps/subjects/fixtures/initial_data.py

Команда для заполнения БД начальными данными.
Запуск: python manage.py shell < apps/subjects/fixtures/initial_data.py
"""
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edubot.settings.development')
django.setup()

from apps.subjects.models import Subject, Topic, Lesson, Task

# Очистить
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
                        'theory': 'Дробь — это запись вида a/b, где a — числитель, b — знаменатель (b ≠ 0). Дробь показывает, сколько равных частей взято от целого.',
                        'tasks': [
                            {'q': 'Сколько четвертей в целом?', 'a': '2', 'b': '3', 'c': '4', 'd': '8', 'correct': 'c', 'exp': '1 = 4/4, значит четвертей — 4.'},
                            {'q': 'Числитель дроби 3/7 равен:', 'a': '7', 'b': '3', 'c': '10', 'd': '4', 'correct': 'b', 'exp': 'Числитель — это верхнее число дроби, 3.'},
                            {'q': 'Какая дробь равна 0.5?', 'a': '1/3', 'b': '2/3', 'c': '1/2', 'd': '3/4', 'correct': 'c', 'exp': '1 ÷ 2 = 0.5'},
                        ]
                    },
                    {
                        'title': 'Сложение дробей', 'duration_min': 10, 'xp_reward': 40, 'difficulty': 3,
                        'video_source': 'youtube', 'video_id': 'uMp8dMaRlGg',
                        'theory': 'Дроби с одинаковыми знаменателями складываются: a/c + b/c = (a+b)/c.',
                        'tasks': [
                            {'q': '1/4 + 2/4 = ?', 'a': '3/8', 'b': '3/4', 'c': '1/2', 'd': '2/4', 'correct': 'b', 'exp': '(1+2)/4 = 3/4'},
                            {'q': '1/2 + 1/4 = ?', 'a': '2/6', 'b': '2/8', 'c': '3/4', 'd': '1/3', 'correct': 'c', 'exp': '2/4 + 1/4 = 3/4'},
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
                        'theory': 'Линейное уравнение: ax + b = c. Решение: перенос слагаемых и деление на коэффициент.',
                        'tasks': [
                            {'q': 'Реши: 2x + 7 = 19', 'a': 'x = 4', 'b': 'x = 6', 'c': 'x = 8', 'd': 'x = 12', 'correct': 'b', 'exp': '2x = 12, x = 6'},
                            {'q': 'Реши: 3x - 6 = 9', 'a': 'x = 1', 'b': 'x = 3', 'c': 'x = 5', 'd': 'x = 7', 'correct': 'c', 'exp': '3x = 15, x = 5'},
                            {'q': 'Реши: x/2 = 8', 'a': 'x = 4', 'b': 'x = 16', 'c': 'x = 10', 'd': 'x = 6', 'correct': 'b', 'exp': 'x = 8 * 2 = 16'},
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
                        'theory': 'Приставки раз-/рас-, без-/бес- пишутся с З перед звонкими согласными и с С перед глухими.',
                        'tasks': [
                            {'q': 'Ра__бить: з или с?', 'a': 'разбить', 'b': 'расбить', 'c': 'разьбить', 'd': 'расьбить', 'correct': 'a', 'exp': 'Б — звонкая, значит приставка раз-.'},
                            {'q': 'Бе__покойный:', 'a': 'безпокойный', 'b': 'беспокойный', 'c': 'без покойный', 'd': 'беc покойный', 'correct': 'b', 'exp': 'П — глухая, значит приставка бес-.'},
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
                        'theory': 'Клетка — основная структурная единица живого. Состоит из мембраны, цитоплазмы, ядра.',
                        'tasks': [
                            {'q': 'Чего нет в животной клетке?', 'a': 'Ядра', 'b': 'Клеточной стенки', 'c': 'Митохондрий', 'd': 'Мембраны', 'correct': 'b', 'exp': 'Клеточная стенка есть только у растений и грибов.'},
                            {'q': 'Где хранится ДНК?', 'a': 'Митохондрия', 'b': 'Ядро', 'c': 'Цитоплазма', 'd': 'Мембрана', 'correct': 'b', 'exp': 'ДНК хранится в ядре клетки.'},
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
    print(f'  ✓ Subject: {subj.name}')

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

print('\n✅ База данных заполнена начальными данными!')
