# 🤖 Квант Backend — Django REST Framework

**Стек:** Python 3.11 + Django 4.2 + Django REST Framework + JWT  
**Архитектура:** REST API для React-фронтенда  
**Дипломный проект:** Адаптивные рекомендации образовательного контента

---

## 🚀 Быстрый старт

```bash
# 1. Создать виртуальное окружение
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux

# 2. Установить зависимости
pip install -r requirements.txt

# 3. Применить миграции
python manage.py makemigrations
python manage.py migrate

# 4. Заполнить БД начальными данными
python apps/subjects/fixtures/initial_data.py

# 5. Создать администратора
python manage.py createsuperuser

# 6. Запустить сервер
python manage.py runserver
```

API доступно на: `http://localhost:8000/api/`  
Admin-панель: `http://localhost:8000/admin/`

---

## 📁 Структура проекта

```
kvant-backend/
│
├── manage.py
├── requirements.txt
│
├── kvant/                         # Конфигурация проекта
│   ├── settings/
│   │   ├── base.py                 # Общие настройки
│   │   └── development.py          # Dev-настройки (DEBUG=True, CORS)
│   └── urls.py                     # Главный роутер
│
├── apps/
│   ├── users/                      # Пользователи (ученик / родитель)
│   │   ├── models.py               # Кастомная модель User с ролями
│   │   ├── serializers.py          # Register, Profile, Child
│   │   ├── views.py                # Register, Profile, Children
│   │   └── urls/
│   │       ├── auth.py             # /api/auth/  (JWT)
│   │       └── users.py            # /api/users/
│   │
│   ├── subjects/                   # Учебный контент
│   │   ├── models.py               # Subject → Topic → Lesson → Task
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py                 # /api/subjects/
│   │   └── fixtures/
│   │       └── initial_data.py     # Скрипт заполнения БД
│   │
│   ├── progress/                   # Прогресс ученика
│   │   ├── models.py               # UserSubjectProgress, TaskAttempt, DailyActivity
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── services.py             # ProgressService — логика XP и серий
│   │   └── urls.py                 # /api/progress/
│   │
│   └── recommendations/            # Адаптивные рекомендации
│       ├── views.py                # Собирает данные → вызывает ML
│       └── urls.py                 # /api/recommendations/
│
└── ml/
    └── recommender.py              # 🧠 Адаптивный алгоритм
```

---

## 🌐 API Endpoints

### Аутентификация
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/register/` | Регистрация |
| POST | `/api/auth/login/` | Вход (→ JWT токены) |
| POST | `/api/auth/refresh/` | Обновить токен |

### Пользователи
| Метод | URL | Описание |
|-------|-----|----------|
| GET/PATCH | `/api/users/me/` | Профиль текущего пользователя |
| GET | `/api/users/children/` | Дети (для родителя) |

### Контент
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/subjects/` | Список предметов |
| GET | `/api/subjects/<slug>/` | Предмет с темами и уроками |
| GET | `/api/subjects/lessons/<id>/` | Урок с заданиями |
| POST | `/api/subjects/tasks/<id>/check/` | Проверить ответ |

### Прогресс
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/progress/` | Весь прогресс ученика |
| POST | `/api/progress/submit/` | Отправить ответ + получить XP |
| GET | `/api/progress/stats/` | Статистика (серия, XP, точность) |

### Рекомендации
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/recommendations/?n=5` | **Персональные рекомендации** |

---

## 🧠 Адаптивный алгоритм (ml/recommender.py)

Класс `AdaptiveRecommender` учитывает **3 фактора**:

1. **Прогресс** (0–100%) — низкий → ПОВТОР, высокий → ВЫЗОВ
2. **Spaced repetition** — давно не занимался → REVIEW
3. **Точность ответов** — низкая точность → повышает приоритет

```python
# Использование
from ml.recommender import AdaptiveRecommender, TopicFeatures

engine = AdaptiveRecommender()
recs   = engine.recommend(features, n=5)
# → List[Recommendation(lesson_id, type, priority, reason)]
```

Алгоритм **не зависит от Django** — работает с чистыми dataclass-объектами.  
Это позволяет легко заменить его на sklearn/нейросеть в будущем.

---

## 🔗 Подключение к React-фронтенду

В React замени `mockData.js` на реальные запросы:

```javascript
// Пример: получить рекомендации
const res = await fetch('http://localhost:8000/api/recommendations/?n=5', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
})
const data = await res.json()
// → { recommendations: [...], count: 5 }
```

CORS уже настроен для `http://localhost:5173` (Vite).

---

## 👨‍💼 Django Admin

После `python manage.py createsuperuser` открой `/admin/` — там можно:
- Добавлять предметы, темы, уроки, задания через UI
- Смотреть прогресс учеников
- Управлять пользователями
