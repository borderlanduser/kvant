import StatCard      from '../ui/StatCard'
import TaskCard      from '../ui/TaskCard'
import WeekChart     from '../ui/WeekChart'
import ProgressBar   from '../ui/ProgressBar'
import { STATS, SUBJECTS, TASKS, WEEK_DATA } from '../../data/mockData'
import styles from './HomePanel.module.css'

/** Presenter: главная панель дашборда. */
export default function HomePanel({ onOpenLesson }) {
  return (
    <div className={styles.wrap}>

      {/* Daily banner */}
      <div className={styles.banner}>
        <div className={styles.bannerLeft}>
          <h3>Дневная цель — почти достигнута!</h3>
          <p>Осталось 2 задания, чтобы сохранить серию 🔥</p>
          <div className={styles.progRow}>
            <div className={styles.bannerBar}>
              <div className={styles.bannerFill} style={{ width: '60%' }} />
            </div>
            <span className={styles.progText}>3 из 5</span>
          </div>
        </div>
        <span className={styles.mascot}>🤖</span>
        <button className={styles.continueBtn} onClick={onOpenLesson}>Продолжить →</button>
      </div>

      {/* Stats */}
      <div className="grid-3">
        {STATS.map((s, i) => <StatCard key={i} {...s} />)}
      </div>

      {/* Subjects + Tip */}
      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Мои предметы</span>
          </div>
          {SUBJECTS.map(subj => (
            <div key={subj.id} className={styles.subjRow} onClick={onOpenLesson}>
              <div className={styles.subjIcon} style={{ background: subj.bg }}>{subj.icon}</div>
              <div className={styles.subjInfo}>
                <div className={styles.subjName}>{subj.name}</div>
                <div className={styles.subjTopic}>{subj.topic}</div>
              </div>
              <div className={styles.subjRight}>
                <span style={{ color: subj.color, fontWeight: 700, fontSize: 13 }}>{subj.progress}%</span>
                <div style={{ width: 72 }}>
                  <ProgressBar value={subj.progress} color={subj.color} height={6} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className={styles.tip}>
            <span className={styles.tipMascot}>🤖</span>
            <div>
              <div className={styles.tipTitle}>Подсказка дня</div>
              <p className={styles.tipText}>Ты не решал дроби уже 5 дней! Самое время повторить — это поможет лучше понять уравнения.</p>
            </div>
          </div>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div className="card-header"><span className="card-title">Достижения</span></div>
            <div className={styles.achGrid}>
              {['🎯','🔥','🔢','🏆'].map((ico, i) => (
                <div key={i} className={`${styles.achItem} ${i < 3 ? styles.achUnlocked : styles.achLocked}`}>
                  <span>{ico}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended + Chart */}
      <div className="grid-1-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Рекомендует ИИ</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>на сегодня</span>
          </div>
          {TASKS.map(t => <TaskCard key={t.id} task={t} onClick={onOpenLesson} />)}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Активность за неделю</span>
          </div>
          <WeekChart data={WEEK_DATA} />
        </div>
      </div>

    </div>
  )
}
