import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { id: 'home',         icon: '🏠', label: 'Главная',       hint: 'Обзор и дневная цель' },
  { id: 'subjects',     icon: '📚', label: 'Мои предметы',  hint: 'Темы и уроки' },
  { id: 'progress',     icon: '📊', label: 'Прогресс',      hint: 'Статистика и достижения' },
  { id: 'tasks',        icon: '⚡', label: 'Задания для тебя', hint: 'ИИ подобрал для тебя' },
  { id: 'achievements', icon: '🏆', label: 'Достижения',    hint: 'Награды и рекорды' },
  { id: 'mistakes',     icon: '📝', label: 'Мои ошибки',       hint: 'Работа над ошибками' },
  { id: 'parent',       icon: '🔑', label: 'Код для родителя', hint: 'Поделись с родителем' },
]

const PARENT_ITEMS = [
  { id: 'home',   icon: '🏠', label: 'Главная',   hint: 'Обзор' },
  { id: 'parent', icon: '👨‍👧', label: 'Мои дети', hint: 'Прогресс детей' },
]

export default function Sidebar({ activePage, onNavigate, user, streak = 0 }) {
  const isParent = user?.role === 'parent'
  const items    = isParent ? PARENT_ITEMS : NAV_ITEMS
  const solved   = Math.floor((user?.xp ?? 0) / 10)

  const messages = [
    streak > 0 ? `🔥 ${streak} дней подряд! Так держать!` : '👋 Начни решать задания!',
    solved > 0 ? `✅ Решено ${solved} задач — молодец!`    : '💪 Реши первое задание!',
    (user?.xp ?? 0) > 100 ? `⭐ Уже ${user.xp} XP — отлично!` : '🚀 Зарабатывай XP за задания!',
  ]
  const msg = messages[Math.floor(Date.now() / 10000) % messages.length]

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoDot}>🤖</div>
        <span className={styles.logoText}>Квант</span>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>Навигация</div>
        {items.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${activePage === item.id ? styles.active : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            <span className={styles.navText}>
              <span className={styles.navLabel}>{item.label}</span>
              <span className={styles.navHint}>{item.hint}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.mascot}>
        <div className={styles.mascotRow}>
          <span className={styles.mascotFace}>🤖</span>
          <div>
            <div className={styles.mascotName}>Бот Квант</div>
            <div className={styles.mascotStatus}>● Онлайн</div>
          </div>
        </div>
        <div className={styles.mascotMsg}>
          {isParent ? '👨‍👧 Следите за успехами детей!' : msg}
        </div>
      </div>
    </aside>
  )
}