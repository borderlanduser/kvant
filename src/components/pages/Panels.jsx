import { useState, useEffect } from 'react'
import ProgressBar     from '../ui/ProgressBar'
import TaskCard        from '../ui/TaskCard'
import AchievementItem from '../ui/AchievementItem'
import WeekChart       from '../ui/WeekChart'
import StatCard        from '../ui/StatCard'
import { getSubjects, getProgress, getStats, getRecommendations, getAdaptiveTask } from '../../api/api'
import s from './PanelCommon.module.css'

// ──────────────────────────────────────────────────────────────────────────────
// VIDEO PLAYER
// ──────────────────────────────────────────────────────────────────────────────
function VideoPlayer({ videoSource, videoId }) {
  if (!videoId) return null
  const src = videoSource === 'youtube'
    ? `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`
    : `https://rutube.ru/play/embed/${videoId}`
  return (
    <div className={s.videoWrap}>
      <iframe
        src={src}
        title="Видеоурок"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className={s.videoFrame}
      />
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// SUBJECTS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function SubjectsPanel({ onOpenLesson, subjects: propSubjects = [], progress: propProgress = [] }) {
  const [view,          setView]          = useState('subjects')
  const [activeSubject, setActiveSubject] = useState(null)
  const [activeTopic,   setActiveTopic]   = useState(null)
  const [activeLesson,  setActiveLesson]  = useState(null)
  const [subjects,      setSubjects]      = useState([])
  const [progress,      setProgress]      = useState([])
  const [loading,       setLoading]       = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [s, p] = await Promise.all([getSubjects(), getProgress()])
      setSubjects(Array.isArray(s) ? s : [])
      setProgress(Array.isArray(p) ? p : [])
      setLoading(false)
    }
    load()
  }, [])

  // Прогресс по теме
  const getTopicProgress = (topicId) => {
    const p = progress.find(p => p.topic === topicId)
    return p?.progress ?? 0
  }

  const SUBJECT_COLORS = {
    'Математика':   { color: '#FFA45B', bg: '#FFF3E8', icon: '🔢' },
    'Русский язык': { color: '#91D9F2', bg: '#E8F4FD', icon: '📖' },
    'Биология':     { color: '#51C878', bg: '#EDFAF3', icon: '🔬' },
    'Физика':       { color: '#F4B51E', bg: '#FFFBE8', icon: '⚡' },
    'История':      { color: '#A29BFE', bg: '#F0EEFF', icon: '🏛️' },
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-light)' }}>
      ⏳ Загрузка предметов...
    </div>
  )

  // Lesson view
  if (view === 'lesson' && activeLesson) {
    const [tab, setTab]           = useState('video')
    const [tasks, setTasks]       = useState(activeLesson.tasks || [])
    const [taskIdx, setTaskIdx]   = useState(0)
    const [selected, setSelected] = useState(null)
    const [submitted, setSubmitted] = useState(false)
    const [score, setScore]       = useState(0)
    const allDone = taskIdx >= tasks.length

    return (
      <div className={s.lessonView}>
        <div className={s.breadcrumb}>
          <button onClick={() => setView('lessons')} className={s.backBtn}>← Назад</button>
          <span className={s.breadSep}>/</span>
          <span>{activeSubject?.name}</span>
          <span className={s.breadSep}>/</span>
          <span>{activeTopic?.title}</span>
          <span className={s.breadSep}>/</span>
          <span className={s.breadCurrent}>{activeLesson.title}</span>
        </div>
        <div className={s.lessonHeader}>
          <div>
            <div className={s.lessonMeta}>{activeSubject?.name} · {activeTopic?.title}</div>
            <h2 className={s.lessonTitle}>{activeLesson.title}</h2>
            <div className={s.lessonTags}>
              <span className={s.tag}>⏱ {activeLesson.duration_min} мин</span>
              <span className={s.tag}>⭐ +{activeLesson.xp_reward} XP</span>
              <span className={s.tag}>📝 {activeLesson.tasks?.length || 0} заданий</span>
            </div>
          </div>
        </div>
        <div className={s.tabs}>
          {['video','theory','tasks'].map(t => (
            <button key={t} className={`${s.tab} ${tab === t ? s.tabActive : ''}`} onClick={() => setTab(t)}>
              {t === 'video' ? '▶ Видео' : t === 'theory' ? '📖 Теория' : '✏️ Задания'}
            </button>
          ))}
        </div>
        {tab === 'video' && (
          <div>
            <VideoPlayer videoSource={activeLesson.video_source} videoId={activeLesson.video_id} />
            <div className={s.videoHint}>После просмотра перейди на вкладку <strong>Теория</strong> или решай <strong>Задания</strong></div>
          </div>
        )}
        {tab === 'theory' && (
          <div className={s.theoryBox}>
            <h3 className={s.theoryTitle}>📖 Краткая теория</h3>
            <p className={s.theoryText}>{activeLesson.theory}</p>
            <button className="btn-primary" onClick={() => setTab('tasks')} style={{ marginTop: 24 }}>Перейти к заданиям →</button>
          </div>
        )}
        {tab === 'tasks' && (
          <div className={s.tasksBox}>
            <p style={{ color: 'var(--text-light)', fontSize: 14 }}>
              Нажми <strong>Продолжить</strong> чтобы начать адаптивные задания по этой теме
            </p>
            <button className="btn-primary" onClick={() => onOpenLesson(activeTopic?.id)}>
              Начать задания →
            </button>
          </div>
        )}
      </div>
    )
  }

  // Topic lessons view
  if (view === 'lessons' && activeTopic) {
    const meta = SUBJECT_COLORS[activeSubject?.name] ?? { color: '#FFA45B', bg: '#FFF3E8' }
    const topicProgress = getTopicProgress(activeTopic.id)
    return (
      <div>
        <div className={s.breadcrumb}>
          <button onClick={() => setView('topics')} className={s.backBtn}>← Назад</button>
          <span className={s.breadSep}>/</span>
          <span>{activeSubject?.name}</span>
          <span className={s.breadSep}>/</span>
          <span className={s.breadCurrent}>{activeTopic.title}</span>
        </div>
        <h2 className={s.pageTitle}>{activeTopic.title}</h2>
        <div className={s.topicProgress}>
          <span style={{ fontWeight: 700, color: meta.color }}>{topicProgress}%</span> освоено
          <ProgressBar value={topicProgress} color={meta.color} height={8} />
        </div>
        <div className={s.lessonsList}>
          {(!activeTopic.lessons || activeTopic.lessons.length === 0) && (
            <div className={s.emptyState}>📭 Уроки скоро появятся</div>
          )}
          {(activeTopic.lessons || []).map(lesson => (
            <div key={lesson.id} className={s.lessonRow}
              onClick={() => { setActiveLesson(lesson); setView('lesson') }}>
              <div className={s.lessonRowIcon} style={{ background: meta.bg }}>▶</div>
              <div className={s.lessonRowInfo}>
                <div className={s.lessonRowTitle}>{lesson.title}</div>
                <div className={s.lessonRowMeta}>{lesson.duration_min} мин · +{lesson.xp_reward} XP</div>
              </div>
              <span className={s.lessonRowArrow}>→</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24 }}>
          <button className="btn-primary" onClick={() => onOpenLesson(activeTopic.id)}>
            🤖 Адаптивное задание по теме
          </button>
        </div>
      </div>
    )
  }

  // Topics view
  if (view === 'topics' && activeSubject) {
    const meta = SUBJECT_COLORS[activeSubject.name] ?? { color: '#FFA45B', bg: '#FFF3E8' }
    return (
      <div>
        <div className={s.breadcrumb}>
          <button onClick={() => setView('subjects')} className={s.backBtn}>← Все предметы</button>
        </div>
        <div className={s.subjectHeroHeader} style={{ borderColor: meta.color }}>
          <span style={{ fontSize: 52 }}>{meta.icon}</span>
          <div>
            <h2 className={s.pageTitle} style={{ marginBottom: 4 }}>{activeSubject.name}</h2>
            <p className={s.pageSub} style={{ marginBottom: 0 }}>
              {(activeSubject.topics || []).length} тем
            </p>
          </div>
        </div>
        <div className={s.topicsGrid}>
          {(activeSubject.topics || []).map(topic => {
            const pct = getTopicProgress(topic.id)
            return (
              <div key={topic.id} className={s.topicCard}
                onClick={() => { setActiveTopic(topic); setView('lessons') }}>
                <div className={s.topicTitle}>{topic.title}</div>
                <ProgressBar value={pct} color={meta.color} height={8} />
                <div className={s.topicMeta}>
                  <span style={{ color: meta.color, fontWeight: 700 }}>{pct}%</span>
                  <span>{(topic.lessons || []).length} уроков</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Subjects grid
  return (
    <div>
      <h2 className={s.pageTitle}>Мои предметы</h2>
      <p className={s.pageSub}>Выбери предмет, чтобы начать учиться</p>
      <div className={s.subjectsGrid}>
        {subjects.map(subj => {
          const meta = SUBJECT_COLORS[subj.name] ?? { color: '#FFA45B', bg: '#FFF3E8', icon: '📚' }
          const topicsProgress = (subj.topics || []).map(t => getTopicProgress(t.id))
          const avg = topicsProgress.length
            ? Math.round(topicsProgress.reduce((a, b) => a + b, 0) / topicsProgress.length)
            : 0
          return (
            <div key={subj.id} className={`card ${s.subjectCardBig}`}
              onClick={() => { setActiveSubject(subj); setView('topics') }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>{meta.icon}</div>
              <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{subj.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 14 }}>
                {(subj.topics || []).length} тем
              </div>
              <ProgressBar value={avg} color={meta.color} height={8} />
              <div style={{ fontSize: 12, fontWeight: 700, color: meta.color, marginTop: 6 }}>{avg}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// PROGRESS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function ProgressPanel({ user }) {
  const [subjects,  setSubjects]  = useState([])
  const [progress,  setProgress]  = useState([])
  const [stats,     setStats]     = useState(null)
  const [weekData,  setWeekData]  = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [sub, prog, st] = await Promise.all([getSubjects(), getProgress(), getStats()])
      setSubjects(Array.isArray(sub) ? sub : [])
      setProgress(Array.isArray(prog) ? prog : [])
      setStats(st)
      setLoading(false)
    }
    load()
  }, [])

  const getSubjectProgress = (subj) => {
    const topicIds = (subj.topics || []).map(t => t.id)
    const relevant = progress.filter(p => topicIds.includes(p.topic))
    if (!relevant.length) return 0
    return Math.round(relevant.reduce((a, p) => a + (p.progress ?? 0), 0) / relevant.length)
  }

  const totalSolved  = user?.xp ? Math.floor(user.xp / 10) : 0
  const streak       = user?.streak_days ?? 0
  const accuracy     = stats?.accuracy ?? 0

  const SUBJECT_COLORS = {
    'Математика':   '#FFA45B',
    'Русский язык': '#91D9F2',
    'Биология':     '#51C878',
    'Физика':       '#F4B51E',
    'История':      '#A29BFE',
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-light)' }}>⏳ Загрузка...</div>
  )

  return (
    <div>
      <h2 className={s.pageTitle}>Мой прогресс</h2>
      <p className={s.pageSub}>Подробная статистика по всем предметам</p>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        {[
          { icon: '🔥', val: streak,       label: 'Дней подряд',    bg: '#FFF3E8' },
          { icon: '⭐', val: user?.xp ?? 0, label: 'Очков опыта',   bg: '#E8F4FD' },
          { icon: '✅', val: totalSolved,   label: 'Заданий решено', bg: '#E8F8EE' },
        ].map((st, i) => (
          <div key={i} className="card">
            <div className={s.statIcon} style={{ background: st.bg }}>{st.icon}</div>
            <div className={s.statVal}>{st.val}</div>
            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{st.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><span className="card-title">Прогресс по предметам</span></div>
        {subjects.length === 0 && (
          <p style={{ color: 'var(--text-light)' }}>Данные пока не загружены</p>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {subjects.map(subj => {
            const avg   = getSubjectProgress(subj)
            const color = SUBJECT_COLORS[subj.name] ?? '#FFA45B'
            return (
              <div key={subj.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{subj.name}</span>
                  <span style={{ fontWeight: 700, color }}>{avg}%</span>
                </div>
                <ProgressBar value={avg} color={color} height={12} />
                <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
                  {(subj.topics || []).length} тем
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Активность за неделю</span></div>
        <WeekChart data={weekData} />
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// TASKS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function TasksPanel({ onOpenLesson }) {
  const [recs,    setRecs]    = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const data = await getRecommendations(8)
      const list = data?.recommendations ?? (Array.isArray(data) ? data : [])
      setRecs(list)
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      <h2 className={s.pageTitle}>Задания</h2>
      <p className={s.pageSub}>ИИ подобрал для тебя задания на сегодня</p>

      <div className={s.adaptiveBanner}>
        <span style={{ fontSize: 28 }}>🤖</span>
        <div>
          <strong>Адаптивные рекомендации</strong>
          <p>Задания подобраны на основе твоего прогресса и истории ответов. Чем больше решаешь — тем точнее подборка.</p>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--text-light)' }}>⏳ Подбираю задания...</p>}

      {!loading && recs.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-light)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p>Реши несколько заданий — ИИ подберёт рекомендации!</p>
        </div>
      )}

      <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {recs.map((r, i) => (
          <div key={i} className="card" style={{ cursor: 'pointer', padding: '16px 20px' }}
            onClick={() => onOpenLesson(r.topic_id)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                  {r.subject_icon} {r.lesson_title || r.topic_title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 6 }}>
                  {r.subject_name} · {r.topic_title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--teal-dark)' }}>{r.reason}</div>
              </div>
              <span style={{
                background: r.type === 'REPEAT' ? '#FFF3E8' : r.type === 'HARD' ? '#EDFAF3' : '#E8F4FD',
                color: r.type === 'REPEAT' ? '#FFA45B' : r.type === 'HARD' ? '#51C878' : '#3a8fb5',
                padding: '4px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap',
              }}>
                {r.type === 'REPEAT' ? '🔄 Повторить' : r.type === 'HARD' ? '🔥 Вызов' : r.type === 'REVIEW' ? '📅 Напоминание' : '🆕 Новое'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// ACHIEVEMENTS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function AchievementsPanel({ user }) {
  const xp      = user?.xp ?? 0
  const streak  = user?.streak_days ?? 0
  const solved  = xp ? Math.floor(xp / 10) : 0

  const ACHIEVEMENTS = [
    { id:1, icon:'🎯', name:'Первые шаги',    desc:'Реши первое задание',      unlocked: solved >= 1  },
    { id:2, icon:'🔥', name:'3 дня подряд',   desc:'3 дня без пропусков',      unlocked: streak >= 3  },
    { id:3, icon:'⭐', name:'100 XP',         desc:'Набери 100 очков опыта',   unlocked: xp >= 100    },
    { id:4, icon:'🔢', name:'10 заданий',     desc:'Реши 10 заданий',          unlocked: solved >= 10 },
    { id:5, icon:'🏆', name:'Неделя подряд',  desc:'7 дней без пропусков',     unlocked: streak >= 7  },
    { id:6, icon:'💯', name:'500 XP',         desc:'Набери 500 очков опыта',   unlocked: xp >= 500    },
    { id:7, icon:'📚', name:'50 заданий',     desc:'Реши 50 заданий',          unlocked: solved >= 50 },
    { id:8, icon:'🌟', name:'1000 XP',        desc:'Набери 1000 очков опыта',  unlocked: xp >= 1000   },
  ]

  const unlocked = ACHIEVEMENTS.filter(a => a.unlocked).length

  return (
    <div>
      <h2 className={s.pageTitle}>Достижения</h2>
      <p className={s.pageSub}>Получено {unlocked} из {ACHIEVEMENTS.length} наград</p>

      <div className={s.achProgress}>
        <ProgressBar value={Math.round(unlocked / ACHIEVEMENTS.length * 100)} color="var(--yellow)" height={10} />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--yellow)', whiteSpace: 'nowrap' }}>
          {unlocked}/{ACHIEVEMENTS.length}
        </span>
      </div>

      <div className={s.achGrid}>
        {ACHIEVEMENTS.map(a => (
          <div key={a.id} style={{
            background: a.unlocked ? '#FFFDF0' : 'var(--bg)',
            border: `2px solid ${a.unlocked ? 'rgba(244,181,30,.4)' : 'transparent'}`,
            borderRadius: 16, padding: '20px 16px', textAlign: 'center',
            opacity: a.unlocked ? 1 : 0.4,
            filter: a.unlocked ? 'none' : 'grayscale(1)',
            transition: 'all .2s',
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>{a.icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{a.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-light)' }}>{a.desc}</div>
            {a.unlocked && <div style={{ fontSize: 11, color: '#F4B51E', marginTop: 6, fontWeight: 700 }}>✓ Получено</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default SubjectsPanel