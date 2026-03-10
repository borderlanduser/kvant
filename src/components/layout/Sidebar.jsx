import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { id: 'home',         icon: '🏠', label: 'Главная'       },
  { id: 'subjects',     icon: '📚', label: 'Мои предметы'  },
  { id: 'progress',     icon: '📊', label: 'Прогресс'      },
  { id: 'tasks',        icon: '⚡', label: 'Задания',  badge: 3 },
  { id: 'achievements', icon: '🏆', label: 'Достижения'    },
]

/** Presenter: боковая панель дашборда. Принимает activePage и onNavigate извне. */
export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoDot}>🤖</div>
        <span className={styles.logoText}>Квант</span>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>Навигация</div>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${activePage === item.id ? styles.active : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
            {item.badge && <span className={styles.badge}>{item.badge}</span>}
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
        <div className={styles.mascotMsg}>Ты решил 3 задачи подряд! Так держать! 🔥</div>
      </div>
    </aside>
  )
}
