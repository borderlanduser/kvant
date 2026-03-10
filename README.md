# 🤖 EduBot — Адаптивная образовательная платформа

**Стек:** React 18 + Vite + React Router v6  
**Архитектура:** Container / Presenter (умные и тупые компоненты)  
**Дипломный проект** · Data Science

---

## 🚀 Быстрый старт

```bash
npm install
npm run dev
```

Открыть в браузере: `http://localhost:5173`

---

## 📁 Структура проекта

```
src/
├── main.jsx                     # Точка входа, BrowserRouter
├── App.jsx                      # Роутинг (React Router)
├── index.css                    # Глобальные стили, CSS-переменные
│
├── data/
│   └── mockData.js              # Моковые данные (предметы, задания, FAQ...)
│
├── hooks/                       # Пользовательские хуки (логика)
│   ├── useLesson.js             # Состояние модального окна урока
│   └── useFaq.js                # Аккордеон FAQ
│
├── containers/                  # Container-компоненты (логика + связывание)
│   ├── DashboardContainer.jsx   # Управляет страницами и уроком
│   └── LessonModalContainer.jsx # Связывает useLesson ↔ LessonModal
│
├── pages/                       # Страницы (тонкие обёртки)
│   ├── LandingPage.jsx          # Лендинг
│   └── DashboardPage.jsx        # Дашборд → DashboardContainer
│
└── components/
    ├── layout/                  # Presenter: каркасные компоненты
    │   ├── Navbar.jsx           # Шапка лендинга
    │   ├── Sidebar.jsx          # Боковое меню дашборда
    │   └── Topbar.jsx           # Верхняя панель дашборда
    │
    ├── ui/                      # Presenter: переиспользуемые UI-атомы
    │   ├── MascotSVG.jsx        # SVG-маскот с анимацией
    │   ├── StatCard.jsx         # Карточка статистики
    │   ├── ProgressBar.jsx      # Полоска прогресса
    │   ├── TaskCard.jsx         # Карточка задания
    │   ├── AchievementItem.jsx  # Элемент достижения
    │   ├── WeekChart.jsx        # Столбчатый график активности
    │   └── LessonModal.jsx      # Модальное окно урока
    │
    └── pages/                   # Presenter: панели дашборда
        ├── HomePanel.jsx        # Главная
        ├── SubjectsPanel.jsx    # Мои предметы
        ├── ProgressPanel.jsx    # Прогресс
        ├── TasksPanel.jsx       # Задания
        └── AchievementsPanel.jsx # Достижения
```

---

## 🏗 Паттерн Container / Presenter

### Presenter-компоненты
- **Только отображение** — принимают данные и колбэки через `props`
- **Нет бизнес-логики** — не обращаются к API, не управляют состоянием приложения
- **Легко тестировать** — достаточно передать нужные props
- Примеры: `StatCard`, `TaskCard`, `LessonModal`, `Sidebar`

### Container-компоненты
- **Управляют состоянием** через хуки (`useState`, кастомные хуки)
- **Получают данные** (из mockData, в будущем — из API)
- **Передают всё в Presenter** через props
- Примеры: `DashboardContainer`, `LessonModalContainer`

### Пример связки

```
DashboardContainer         ← управляет activePage и lessonState
  ├── Sidebar               ← получает activePage, onNavigate
  ├── Topbar                ← получает name, streak, xp
  ├── HomePanel             ← получает onOpenLesson
  └── LessonModalContainer  ← получает lessonState
        └── LessonModal     ← получает все данные и колбэки
```

---

## 🎨 Дизайн-система

| CSS-переменная  | HEX       | Назначение                    |
|-----------------|-----------|-------------------------------|
| `--orange`      | `#FFA45B` | CTA-кнопки, акценты           |
| `--yellow`      | `#F4B51E` | Звёзды, достижения            |
| `--teal`        | `#91D9F2` | Навигация, прогресс           |
| `--green`       | `#51C878` | Успех, правильные ответы      |
| `--card-bg`     | `#E8F4FD` | Вторичный фон                 |
| `--text`        | `#2D3436` | Основной текст                |

**Шрифты:** Manrope (заголовки) + Open Sans (текст)  
**CSS Modules** — изоляция стилей на уровне компонента

---

## 🔮 Следующие шаги (ML-интеграция)

- [ ] REST API для рекомендаций от ML-модели
- [ ] Замена `mockData` на реальный бэкенд
- [ ] Аутентификация (ученик / родитель)
- [ ] Дашборд родителя
- [ ] A/B тестирование геймификации
- [ ] Подключение алгоритма spaced repetition
