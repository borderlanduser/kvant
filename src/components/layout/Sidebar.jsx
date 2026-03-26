import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { id: 'home',         icon: '🏠', label: 'Главная'      },
  { id: 'subjects',     icon: '📚', label: 'Мои предметы' },
  { id: 'progress',     icon: '📊', label: 'Прогресс'     },
  { id: 'tasks',        icon: '⚡', label: 'Задания'      },
  { id: 'achievements', icon: '🏆', label: 'Достижения'   },
  { id: 'mistakes', icon: '📝', label: 'Мои ошибки' },
]

const PARENT_ITEMS = [
  { id: 'home',   icon: '🏠', label: 'Главная'   },
  { id: 'parent', icon: '👨‍👧', label: 'Мои дети' },
]

export default function Sidebar({ activePage, onNavigate, user, streak = 0 }) {
  const isParent = user?.role === 'parent'
  const items = isParent ? PARENT_ITEMS : NAV_ITEMS

  const solved = Math.floor((user?.xp ?? 0) / 10)

  const messages = [
    streak > 0 ? `🔥 ${streak} дней подряд! Так держать!` : '👋 Начни решать задания!',
    solved > 0 ? `✅ Решено ${solved} задач — молодец!` : '💪 Реши первое задание!',
    user?.xp > 100 ? `⭐ Уже ${user.xp} XP — отличный результат!` : '🚀 Зарабатывай XP за задания!',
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
            {item.label}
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
