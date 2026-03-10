import styles from './AchievementItem.module.css'

/** Presenter: элемент достижения. */
export default function AchievementItem({ achievement }) {
  return (
    <div className={`${styles.item} ${achievement.unlocked ? styles.unlocked : styles.locked}`}>
      <span className={styles.icon}>{achievement.icon}</span>
      <span className={styles.name}>{achievement.name}</span>
      {achievement.desc && <span className={styles.desc}>{achievement.desc}</span>}
    </div>
  )
}
