import styles from './TaskCard.module.css'

const LABELS = {
  NEW:    { text: 'НОВОЕ',  bg: 'var(--green)',  color: 'white' },
  REPEAT: { text: 'ПОВТОР', bg: 'var(--teal)',   color: 'var(--text)' },
  HARD:   { text: 'ВЫЗОВ',  bg: 'var(--yellow)', color: 'var(--text)' },
  REVIEW: { text: 'ПОВТОР', bg: 'var(--teal)',   color: 'var(--text)' },
  // fallback для старых данных
  new:    { text: 'НОВОЕ',  bg: 'var(--green)',  color: 'white' },
  repeat: { text: 'ПОВТОР', bg: 'var(--teal)',   color: 'var(--text)' },
  hard:   { text: 'ВЫЗОВ',  bg: 'var(--yellow)', color: 'var(--text)' },
}

export default function TaskCard({ task, onClick }) {
  const badge = LABELS[task.type] ?? { text: 'НОВОЕ', bg: 'var(--green)', color: 'white' }
  const stars = task.stars ? '★'.repeat(task.stars) + '☆'.repeat(3 - task.stars) : '★★☆'

  return (
    <div className={styles.card} onClick={onClick}>
      <span className={styles.badge} style={{ background: badge.bg, color: badge.color }}>
        {badge.text}
      </span>
      <div className={styles.body}>
        <div className={styles.title}>{task.title}</div>
        <div className={styles.meta}>{task.subject}</div>
      </div>
      <div className={styles.stars}>{stars}</div>
    </div>
  )
}