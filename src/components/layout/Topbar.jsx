import styles from './Topbar.module.css'

/** Presenter: верхняя панель дашборда. */
export default function Topbar({ name = 'Алёша', streak = 7, xp = 1240 }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.greeting}>
        Привет, <span className={styles.name}>{name}</span> 👋
      </div>
      <div className={styles.right}>
        <div className={styles.streakBadge}>🔥 {streak} дней подряд</div>
        <div className={styles.xpBadge}>⭐ {xp.toLocaleString()} XP</div>
        <div className={styles.avatar}>😎</div>
      </div>
    </header>
  )
}
