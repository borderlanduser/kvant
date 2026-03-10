import styles from './StatCard.module.css'

/** Presenter: карточка со статистикой. Только отображение. */
export default function StatCard({ icon, value, label, delta, positive, bg }) {
  return (
    <div className={styles.card}>
      <div className={styles.icon} style={{ background: bg }}>{icon}</div>
      <div className={styles.value}>{value}</div>
      <div className={styles.label}>{label}</div>
      {delta && (
        <div className={`${styles.delta} ${positive ? styles.up : styles.same}`}>
          {delta}
        </div>
      )}
    </div>
  )
}
