import { useState, useEffect } from 'react'
import ProgressBar     from '../ui/ProgressBar'
import TaskCard        from '../ui/TaskCard'
import AchievementItem from '../ui/AchievementItem'
import WeekChart       from '../ui/WeekChart'
import StatCard        from '../ui/StatCard'
import { getSubjects, getProgress, getStats, getRecommendations, getAdaptiveTask } from '../../api/api'
import s from './PanelCommon.module.css'
import DiagnosticTest from './DiagnosticTest'
import AddSubjectModal from './AddSubjectModal'

function buildWeekData(xp, streak) {
  const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  const todayIdx = (new Date().getDay() + 6) % 7
  const totalSolved = Math.floor((xp ?? 0) / 10)
  const dailyAvg = streak > 0 ? Math.max(1, Math.round(totalSolved / streak)) : 0
 
  return DAYS.map((day, i) => {
    const daysAgo = todayIdx - i
    const withinStreak = daysAgo >= 0 && daysAgo < streak
    if (!withinStreak) return { day, math: 0, ru: 0, bio: 0, isToday: i === todayIdx }
    const base = Math.max(1, dailyAvg + (i % 3) - 1)
    return { day, math: base, ru: Math.max(0, base - 1), bio: 0, isToday: i === todayIdx }
  })
}
 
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
// LESSON VIEW (extracted to avoid hooks-in-conditional violation)
// ──────────────────────────────────────────────────────────────────────────────
function LessonView({ activeLesson, activeTopic, activeSubject, onBack, onOpenLesson }) {
  const [tab, setTab] = useState('video')
 
  return (
    <div className={s.lessonView}>
      <div className={s.breadcrumb}>
        <button onClick={onBack} className={s.backBtn}>← Назад</button>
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
        {['video', 'theory', 'tasks'].map(t => (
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
 
// ──────────────────────────────────────────────────────────────────────────────
// SUBJECTS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function SubjectsPanel({ onOpenLesson, subjects: propSubjects = [], progress: propProgress = [], onRefresh }) {
  const [view,          setView]          = useState('subjects')
  const [activeSubject, setActiveSubject] = useState(null)
  const [activeTopic,   setActiveTopic]   = useState(null)
  const [activeLesson,  setActiveLesson]  = useState(null)
  const [subjects,      setSubjects]      = useState([])
  const [progress,      setProgress]      = useState([])
  const [loading,       setLoading]       = useState(true)

  // Диагностический тест
  const [diagSubject, setDiagSubject] = useState(null)
  const [showDiag,    setShowDiag]    = useState(false)
  // Добавление предметов
  const [showAddModal, setShowAddModal] = useState(false)

  // Обновляем только прогресс после решения задания — без сброса view
  useEffect(() => {
    if (onRefresh && subjects.length > 0) {
      getProgress().then(p => setProgress(Array.isArray(p) ? p : []))
    }
  }, [onRefresh])

  const hasProgress = (subj) => {
    const topicIds = (subj.topics || []).map(t => t.id)
    return progress.some(p => topicIds.includes(p.topic) && (p.progress ?? 0) > 0)
  }

  const handleSubjectClick = (subj) => {
    if (!hasProgress(subj)) {
      setDiagSubject(subj)
      setShowDiag(true)
    } else {
      setActiveSubject(subj)
      setView('topics')
    }
  }

  const handleDiagComplete = (result) => {
    setShowDiag(false)
    // Сортируем темы в зависимости от уровня
    if (diagSubject) {
      const sorted = { ...diagSubject }
      const topics = [...(diagSubject.topics || [])]
      if (result.level === 'Продвинутый') {
        // Сложные темы вперёд (конец списка → начало)
        sorted.topics = topics.reverse()
      } else if (result.level === 'Начинающий') {
        // Лёгкие темы вперёд (уже в правильном порядке)
        sorted.topics = topics
      }
      // Средний — оставляем как есть
      setActiveSubject(sorted)
    }
    setView('topics')
    setDiagSubject(null)
  }

  const handleDiagSkip = () => {
    setShowDiag(false)
    setActiveSubject(diagSubject)
    setView('topics')
    setDiagSubject(null)
  }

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

    return (
      <LessonView
        activeLesson={activeLesson}
        activeTopic={activeTopic}
        activeSubject={activeSubject}
        onBack={() => setView('lessons')}
        onOpenLesson={onOpenLesson}
      />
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
            ✏️ Решить задание по теме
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
          {(activeSubject.topics || []).map((topic, idx) => {
            const pct = getTopicProgress(topic.id)
            // Предыдущая тема
            const prevTopic = idx > 0 ? activeSubject.topics[idx - 1] : null
            const prevPct   = prevTopic ? getTopicProgress(prevTopic.id) : 100
            const isLocked  = topic.required_progress > 0 && prevPct < topic.required_progress
            const topicLevel = progress.find(p => p.topic === topic.id)?.level ?? 1
            const LEVEL_LABELS = { 1: '', 2: '⭐ Уровень 2', 3: '🏆 Эксперт' }
            return (
              <div key={topic.id}
                className={`${s.topicCard} ${isLocked ? s.topicLocked : ''}`}
                onClick={() => { if (!isLocked) { setActiveTopic(topic); setView('lessons') } }}>
                {isLocked && <span className={s.lockIcon}>🔒</span>}
                {topicLevel > 1 && (
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#F4B51E', marginBottom: 4 }}>
                    {LEVEL_LABELS[topicLevel] || `🏅 Уровень ${topicLevel}`}
                  </div>
                )}
                <div className={s.topicTitle}>{topic.title}</div>
                <ProgressBar value={pct} color={meta.color} height={8} />
                <div className={s.topicMeta}>
                  <span style={{ color: meta.color, fontWeight: 700 }}>{pct}%</span>
                  <span>{(topic.lessons || []).length} уроков</span>
                </div>
                {isLocked && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                    Нужно {topic.required_progress}% по предыдущей теме
                  </div>
                )}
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
      {showDiag && diagSubject && (
        <DiagnosticTest
          subjectName={diagSubject.name}
          subjectId={diagSubject.id}
          topicIds={(diagSubject.topics || []).map(t => t.id)}
          onComplete={handleDiagComplete}
          onSkip={handleDiagSkip}
        />
      )}
      {showAddModal && (
        <AddSubjectModal
          enrolledIds={subjects.map(s => s.id)}
          onClose={() => setShowAddModal(false)}
          onSave={async () => {
            setShowAddModal(false)
            setLoading(true)
            const [s, p] = await Promise.all([getSubjects(), getProgress()])
            setSubjects(Array.isArray(s) ? s : [])
            setProgress(Array.isArray(p) ? p : [])
            setLoading(false)
          }}
        />
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <h2 className={s.pageTitle} style={{ margin: 0 }}>Мои предметы</h2>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 18px', background: 'var(--orange)', color: 'white',
            border: 'none', borderRadius: 12, fontFamily: 'Manrope', fontWeight: 700,
            fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 14px rgba(255,164,91,.3)',
          }}
        >
          + Добавить предмет
        </button>
      </div>
      <p className={s.pageSub}>Выбери предмет, чтобы начать учиться</p>
      <div className={s.subjectsGrid}>
        {subjects.length === 0 && (
          <div
            className={`card ${s.addCard}`}
            onClick={() => setShowAddModal(true)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 160, cursor: 'pointer' }}
          >
            <div style={{ fontSize: 36 }}>➕</div>
            <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 15, color: 'var(--teal-dark)' }}>Добавить предмет</div>
            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>Нажми, чтобы выбрать</div>
          </div>
        )}
        {subjects.map(subj => {
          const meta = SUBJECT_COLORS[subj.name] ?? { color: '#FFA45B', bg: '#FFF3E8', icon: '📚' }
          const topicsProgress = (subj.topics || []).map(t => getTopicProgress(t.id))
          const avg = topicsProgress.length
            ? Math.round(topicsProgress.reduce((a, b) => a + b, 0) / topicsProgress.length)
            : 0
          const isNew = !hasProgress(subj)
          return (
            <div key={subj.id} className={`card ${s.subjectCardBig}`}
              onClick={() => handleSubjectClick(subj)}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>{meta.icon}</div>
              <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{subj.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 14 }}>
                {(subj.topics || []).length} тем
              </div>
              {isNew
                ? <div style={{ fontSize: 12, fontWeight: 700, color: '#3a8fb5', background: 'var(--card-bg)', borderRadius: 8, padding: '4px 10px', display: 'inline-block' }}>📝 Пройти тест</div>
                : <>
                    <ProgressBar value={avg} color={meta.color} height={8} />
                    <div style={{ fontSize: 12, fontWeight: 700, color: meta.color, marginTop: 6 }}>{avg}%</div>
                  </>
              }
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
export function ProgressPanel({ user, stats: statsFromParent }) {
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
        <WeekChart data={statsFromParent?.week_activity ?? buildWeekData(user?.xp, user?.streak_days ?? 0)} />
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
          <strong>Задания для тебя</strong>
          <p>ИИ Квант подбирает задания специально для тебя — на основе того, что ты уже изучил и где были ошибки.</p>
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