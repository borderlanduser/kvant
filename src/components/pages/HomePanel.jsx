import StatCard    from '../ui/StatCard'
import TaskCard    from '../ui/TaskCard'
import WeekChart   from '../ui/WeekChart'
import ProgressBar from '../ui/ProgressBar'
import styles from './HomePanel.module.css'

const SUBJECT_COLORS = {
  'Математика':   { color: '#FFA45B', bg: '#FFF3E8', icon: '🔢' },
  'Русский язык': { color: '#91D9F2', bg: '#E8F4FD', icon: '📖' },
  'Биология':     { color: '#51C878', bg: '#EDFAF3', icon: '🔬' },
  'Физика':       { color: '#F4B51E', bg: '#FFFBE8', icon: '⚡' },
  'История':      { color: '#A29BFE', bg: '#F0EEFF', icon: '🏛️' },
}

export default function HomePanel({ onOpenLesson, subjects: rawSubjects, progress: rawProgress, stats, recommendations: rawRecs, user }) {
  const subjects        = Array.isArray(rawSubjects) ? rawSubjects : []
  const progress        = Array.isArray(rawProgress) ? rawProgress : []
  const recommendations = Array.isArray(rawRecs) ? rawRecs : []

  // Реальные данные из user и progress
  const totalXP    = user?.xp ?? 0
  const streak     = user?.streak_days ?? 0
  // Считаем из XP: каждое задание даёт 10 XP
  const totalSolved = Math.floor(totalXP / 10)

  const STATS = [
    { icon: '🔥', label: 'Дней подряд',   value: streak,                    trend: '+1 сегодня',    trendUp: true },
    { icon: '⭐', label: 'Очков опыта',    value: totalXP.toLocaleString(), trend: '+80 за неделю', trendUp: true },
    { icon: '✅', label: 'Заданий решено', value: totalSolved,               trend: '+8 за неделю',  trendUp: true },
  ]

  // Прогресс по предметам: progress[].topic — это ID темы
  // Для каждого предмета берём среднее по его темам
  const progressByTopic = {}
  progress.filter(Boolean).forEach(p => {
    if (p.topic != null) progressByTopic[p.topic] = p.progress ?? 0
  })

  const getSubjectProgress = (subj) => {
    const topicIds = (subj.topics || []).map(t => t.id)
    if (!topicIds.length) return 0
    const values = topicIds.map(id => progressByTopic[id] ?? 0)
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length)
  }

  // Дневная цель считается из DailyActivity — пока считаем из totalSolved
  const dailyGoal = 5
  const dailyDone = Math.min(totalSolved, dailyGoal)
  const dailyPct  = Math.round((dailyDone / dailyGoal) * 100)

  // Первая тема первого предмета для кнопки "Продолжить"
  const firstTopicId = subjects[0]?.topics?.[0]?.id ?? 1

  return (
    <div className={styles.wrap}>

      {/* Daily banner */}
      <div className={styles.banner}>
        <div className={styles.bannerLeft}>
          <h3>Дневная цель — {dailyPct >= 100 ? 'достигнута! 🎉' : 'почти достигнута!'}</h3>
          <p>Осталось {Math.max(0, dailyGoal - dailyDone)} заданий, чтобы сохранить серию 🔥</p>
          <div className={styles.progRow}>
            <div className={styles.bannerBar}>
              <div className={styles.bannerFill} style={{ width: `${Math.min(dailyPct, 100)}%` }} />
            </div>
            <span className={styles.progText}>{dailyDone} из {dailyGoal}</span>
          </div>
        </div>
        <span className={styles.mascot}>🤖</span>
        <button className={styles.continueBtn} onClick={() => onOpenLesson(firstTopicId)}>
          Продолжить →
        </button>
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
          {subjects.length === 0 && (
            <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>Предметы не найдены</p>
          )}
          {subjects.map(subj => {
            const meta  = SUBJECT_COLORS[subj.name] ?? { color: '#FFA45B', bg: '#FFF3E8', icon: '📚' }
            const pct   = getSubjectProgress(subj)
            const topic = subj.topics?.[0]?.title ?? 'Начальный уровень'
            const topicId = subj.topics?.[0]?.id ?? subj.id
            return (
              <div key={subj.id} className={styles.subjRow} onClick={() => onOpenLesson(topicId)}>
                <div className={styles.subjIcon} style={{ background: meta.bg }}>{meta.icon}</div>
                <div className={styles.subjInfo}>
                  <div className={styles.subjName}>{subj.name}</div>
                  <div className={styles.subjTopic}>{topic}</div>
                </div>
                <div className={styles.subjRight}>
                  <span style={{ color: meta.color, fontWeight: 700, fontSize: 13 }}>{pct}%</span>
                  <div style={{ width: 72 }}>
                    <ProgressBar value={pct} color={meta.color} height={6} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className={styles.tip}>
            <span className={styles.tipMascot}>🤖</span>
            <div>
              <div className={styles.tipTitle}>Подсказка дня</div>
              <p className={styles.tipText}>
                {recommendations[0]
                  ? `Рекомендую: ${recommendations[0].lesson_title ?? recommendations[0].topic_title ?? 'новый урок'} — ${recommendations[0].reason ?? ''}`
                  : 'Реши сегодня хотя бы одно задание — это поможет закрепить материал! 💪'}
              </p>
            </div>
          </div>
          <div className="card" style={{ padding: '18px 20px' }}>
            <div className="card-header"><span className="card-title">Достижения</span></div>
            <div className={styles.achGrid}>
              {[
                { ico: '🎯', unlocked: totalSolved >= 1  },
                { ico: '🔥', unlocked: streak >= 3       },
                { ico: '⭐', unlocked: totalXP >= 100    },
                { ico: '🏆', unlocked: totalSolved >= 50 },
              ].map((a, i) => (
                <div key={i} className={`${styles.achItem} ${a.unlocked ? styles.achUnlocked : styles.achLocked}`}>
                  <span>{a.ico}</span>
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
          {recommendations.length === 0
            ? <p style={{ color: 'var(--text-muted)', padding: '12px 0' }}>Реши несколько заданий — ИИ подберёт рекомендации!</p>
            : recommendations.slice(0, 4).map((r, i) => (
                <TaskCard key={i} task={{
                  id:      r.lesson_id ?? i,
                  title:   r.lesson_title ?? r.topic_title ?? 'Урок',
                  subject: r.subject_name ?? '',
                  type:    r.type ?? 'NEW',
                  xp:      10,
                }} onClick={() => onOpenLesson(r.topic_id)} />
              ))
          }
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Активность за неделю</span>
          </div>
          <WeekChart data={[]} />
        </div>
      </div>

    </div>
  )
}