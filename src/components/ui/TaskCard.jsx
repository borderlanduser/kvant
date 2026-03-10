import styles from './TaskCard.module.css'

const LABELS = {
  new:    { text: 'НОВОЕ',  bg: 'var(--green)',  color: 'white' },
  repeat: { text: 'ПОВТОР', bg: 'var(--teal)',   color: 'var(--text)' },
  hard:   { text: 'ВЫЗОВ',  bg: 'var(--yellow)', color: 'var(--text)' },
}

/** Presenter: карточка задания. Принимает onClick извне. */
export default function TaskCard({ task, onClick }) {
  const badge = LABELS[task.type]
  const stars = '★'.repeat(task.stars) + '☆'.repeat(3 - task.stars)

  return (
    <div className={styles.card} onClick={onClick}>
      <span className={styles.badge} style={{ background: badge.bg, color: badge.color }}>
        {badge.text}
      </span>
      <div className={styles.body}>
        <div className={styles.title}>{task.title}</div>
        <div className={styles.meta}>{task.subject} · {task.time} · {task.count} задания</div>
      </div>
      <div className={styles.stars}>{stars}</div>
    </div>
  )
}
