import { useState } from 'react'
import ProgressBar     from '../ui/ProgressBar'
import TaskCard        from '../ui/TaskCard'
import AchievementItem from '../ui/AchievementItem'
import WeekChart       from '../ui/WeekChart'
import { CURRICULUM, SUBJECTS, TASKS, ACHIEVEMENTS, WEEK_DATA, STATS } from '../../data/mockData'
import StatCard from '../ui/StatCard'
import s from './PanelCommon.module.css'

// ──────────────────────────────────────────────────────────────────────────────
// VIDEO PLAYER
// ──────────────────────────────────────────────────────────────────────────────
function VideoPlayer({ video }) {
  if (!video) return null
  const src = video.platform === 'youtube'
    ? `https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1`
    : `https://rutube.ru/play/embed/${video.id}`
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
// LESSON VIEW (видео + теория + задания)
// ──────────────────────────────────────────────────────────────────────────────
function LessonView({ lesson, subject, topic, onBack }) {
  const [tab,        setTab]        = useState('video')   // video | theory | tasks
  const [selected,   setSelected]   = useState(null)
  const [submitted,  setSubmitted]  = useState(false)
  const [score,      setScore]      = useState(0)
  const [taskIndex,  setTaskIndex]  = useState(0)

  const tasks    = lesson.tasks || []
  const task     = tasks[taskIndex]
  const allDone  = taskIndex >= tasks.length

  function handleSubmit() {
    if (selected === null) return
    if (tasks[taskIndex].answers[selected] && tasks[taskIndex].correct === selected) {
      setScore(p => p + 1)
    }
    setSubmitted(true)
  }
  function handleNext() {
    setTaskIndex(p => p + 1)
    setSelected(null)
    setSubmitted(false)
  }

  return (
    <div className={s.lessonView}>
      {/* Breadcrumb */}
      <div className={s.breadcrumb}>
        <button onClick={onBack} className={s.backBtn}>← Назад</button>
        <span className={s.breadSep}>/</span>
        <span>{subject.name}</span>
        <span className={s.breadSep}>/</span>
        <span>{topic.title}</span>
        <span className={s.breadSep}>/</span>
        <span className={s.breadCurrent}>{lesson.title}</span>
      </div>

      {/* Header */}
      <div className={s.lessonHeader}>
        <div>
          <div className={s.lessonMeta}>{subject.icon} {subject.name} · {topic.title}</div>
          <h2 className={s.lessonTitle}>{lesson.title}</h2>
          <div className={s.lessonTags}>
            <span className={s.tag}>⏱ {lesson.duration}</span>
            <span className={s.tag}>⭐ +{lesson.xp} XP</span>
            <span className={s.tag}>📝 {tasks.length} заданий</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={s.tabs}>
        {['video','theory','tasks'].map(t => (
          <button
            key={t}
            className={`${s.tab} ${tab === t ? s.tabActive : ''}`}
            onClick={() => setTab(t)}
          >
            { t === 'video' ? '▶ Видео' : t === 'theory' ? '📖 Теория' : '✏️ Задания' }
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'video' && (
        <div>
          <VideoPlayer video={lesson.video} />
          <div className={s.videoHint}>
            После просмотра перейди на вкладку <strong>Теория</strong> или сразу решай <strong>Задания</strong>
          </div>
        </div>
      )}

      {tab === 'theory' && (
        <div className={s.theoryBox}>
          <h3 className={s.theoryTitle}>📖 Краткая теория</h3>
          <p className={s.theoryText}>{lesson.theory}</p>
          <button className="btn-primary" onClick={() => setTab('tasks')} style={{ marginTop: 24 }}>
            Перейти к заданиям →
          </button>
        </div>
      )}

      {tab === 'tasks' && (
        <div className={s.tasksBox}>
          {allDone ? (
            <div className={s.resultBox}>
              <div className={s.resultEmoji}>{score === tasks.length ? '🎉' : score > 0 ? '👍' : '🤔'}</div>
              <h3 className={s.resultTitle}>
                {score === tasks.length ? 'Отлично! Все верно!' : `Верно ${score} из ${tasks.length}`}
              </h3>
              <div className={s.resultStars}>
                {'⭐'.repeat(score === tasks.length ? 3 : score > 0 ? 2 : 1)}
              </div>
              <p style={{ color: 'var(--text-light)', marginBottom: 24 }}>
                +{Math.round(lesson.xp * (score / tasks.length))} XP получено
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-secondary" onClick={() => { setTaskIndex(0); setScore(0); setSubmitted(false); setSelected(null) }}>
                  Повторить
                </button>
                <button className="btn-primary" onClick={onBack}>К темам →</button>
              </div>
            </div>
          ) : (
            <>
              <div className={s.taskProgress}>
                Вопрос {taskIndex + 1} из {tasks.length}
                <div className={s.taskProgBar}>
                  <div className={s.taskProgFill} style={{ width: `${(taskIndex / tasks.length) * 100}%` }} />
                </div>
              </div>
              <div className={s.questionBox}>
                <strong className={s.questionText}>{task.q}</strong>
              </div>
              <div className={s.answersGrid}>
                {task.answers.map((ans, i) => {
                  let cls = s.answerBtn
                  if (submitted) {
                    if (i === task.correct)                          cls = `${s.answerBtn} ${s.correct}`
                    else if (i === selected && i !== task.correct)  cls = `${s.answerBtn} ${s.wrong}`
                  } else if (i === selected) {
                    cls = `${s.answerBtn} ${s.selected}`
                  }
                  return (
                    <button key={i} className={cls}
                      onClick={() => !submitted && setSelected(i)}>
                      {ans}
                    </button>
                  )
                })}
              </div>
              {!submitted ? (
                <button className="btn-primary" onClick={handleSubmit} disabled={selected === null}>
                  Проверить
                </button>
              ) : (
                <button className="btn-primary" onClick={handleNext}>
                  {taskIndex + 1 < tasks.length ? 'Следующий вопрос →' : 'Завершить'}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// TOPIC VIEW (список уроков)
// ──────────────────────────────────────────────────────────────────────────────
function TopicView({ subject, topic, onSelectLesson, onBack }) {
  return (
    <div>
      <div className={s.breadcrumb}>
        <button onClick={onBack} className={s.backBtn}>← Назад</button>
        <span className={s.breadSep}>/</span>
        <span>{subject.name}</span>
        <span className={s.breadSep}>/</span>
        <span className={s.breadCurrent}>{topic.title}</span>
      </div>
      <h2 className={s.pageTitle}>{topic.title}</h2>
      <div className={s.topicProgress}>
        <span style={{ fontWeight: 700, color: subject.color }}>{topic.progress}%</span> освоено
        <ProgressBar value={topic.progress} color={subject.color} height={8} />
      </div>
      <div className={s.lessonsList}>
        {topic.lessons.length === 0 && (
          <div className={s.emptyState}>📭 Уроки скоро появятся</div>
        )}
        {topic.lessons.map(lesson => (
          <div key={lesson.id} className={s.lessonRow} onClick={() => onSelectLesson(lesson)}>
            <div className={s.lessonRowIcon} style={{ background: subject.bg }}>▶</div>
            <div className={s.lessonRowInfo}>
              <div className={s.lessonRowTitle}>{lesson.title}</div>
              <div className={s.lessonRowMeta}>{lesson.duration} · {lesson.tasks?.length || 0} заданий · +{lesson.xp} XP</div>
            </div>
            <span className={s.lessonRowArrow}>→</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// SUBJECTS PANEL (главный экран предметов)
// ──────────────────────────────────────────────────────────────────────────────
export function SubjectsPanel({ onOpenLesson }) {
  const [view,           setView]           = useState('subjects') // subjects | topics | lessons | lesson
  const [activeSubject,  setActiveSubject]  = useState(null)
  const [activeTopic,    setActiveTopic]    = useState(null)
  const [activeLesson,   setActiveLesson]   = useState(null)

  const allSubjects = Object.values(CURRICULUM)

  if (view === 'lesson') {
    return <LessonView
      lesson={activeLesson} subject={activeSubject} topic={activeTopic}
      onBack={() => setView('lessons')}
    />
  }

  if (view === 'lessons') {
    return <TopicView
      subject={activeSubject} topic={activeTopic}
      onSelectLesson={l => { setActiveLesson(l); setView('lesson') }}
      onBack={() => setView('topics')}
    />
  }

  if (view === 'topics') {
    return (
      <div>
        <div className={s.breadcrumb}>
          <button onClick={() => setView('subjects')} className={s.backBtn}>← Все предметы</button>
        </div>
        <div className={s.subjectHeroHeader} style={{ borderColor: activeSubject.color }}>
          <span style={{ fontSize: 52 }}>{activeSubject.icon}</span>
          <div>
            <h2 className={s.pageTitle} style={{ marginBottom: 4 }}>{activeSubject.name}</h2>
            <p className={s.pageSub} style={{ marginBottom: 0 }}>
              {activeSubject.topics.filter(t => t.progress > 0).length} из {activeSubject.topics.length} тем начато
            </p>
          </div>
        </div>
        <div className={s.topicsGrid}>
          {activeSubject.topics.map(topic => (
            <div
              key={topic.id}
              className={`${s.topicCard} ${!topic.unlocked ? s.topicLocked : ''}`}
              onClick={() => { if (topic.unlocked) { setActiveTopic(topic); setView('lessons') } }}
            >
              {!topic.unlocked && <span className={s.lockIcon}>🔒</span>}
              <div className={s.topicTitle}>{topic.title}</div>
              <ProgressBar value={topic.progress} color={activeSubject.color} height={8} />
              <div className={s.topicMeta}>
                <span style={{ color: activeSubject.color, fontWeight: 700 }}>{topic.progress}%</span>
                <span>{topic.lessons.length} урок{topic.lessons.length === 1 ? '' : 'ов'}</span>
              </div>
            </div>
          ))}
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
        {allSubjects.map(subj => {
          const avgProgress = Math.round(
            subj.topics.reduce((a, t) => a + t.progress, 0) / subj.topics.length
          )
          return (
            <div key={subj.id} className={`card ${s.subjectCardBig}`}
              onClick={() => { setActiveSubject(subj); setView('topics') }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>{subj.icon}</div>
              <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{subj.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 14 }}>
                {subj.topics.length} тем · {subj.topics.reduce((a,t) => a + t.lessons.length, 0)} уроков
              </div>
              <ProgressBar value={avgProgress} color={subj.color} height={8} />
              <div style={{ fontSize: 12, fontWeight: 700, color: subj.color, marginTop: 6 }}>{avgProgress}%</div>
            </div>
          )
        })}
        <div className={`card ${s.addCard}`}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>➕</div>
          <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 17, color: 'var(--teal-dark)', marginBottom: 4 }}>Добавить предмет</div>
          <div style={{ fontSize: 13, color: 'var(--text-light)' }}>Химия, Литература и др.</div>
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// PROGRESS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function ProgressPanel() {
  return (
    <div>
      <h2 className={s.pageTitle}>Мой прогресс</h2>
      <p className={s.pageSub}>Подробная статистика по всем предметам</p>
      <div className="grid-3" style={{ marginBottom: 20 }}>
        {[
          { icon:'📅', val:'23',  label:'Дней занятий',   bg:'#FFF3E8' },
          { icon:'⏱️', val:'14 ч',label:'Общее время',    bg:'#E8F8EE' },
          { icon:'🎯', val:'73%', label:'Верных ответов', bg:'#FFFBEA' },
        ].map((st, i) => (
          <div key={i} className="card">
            <div className={s.statIcon} style={{ background: st.bg }}>{st.icon}</div>
            <div className={s.statVal}>{st.val}</div>
            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{st.label}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Прогресс по предметам</span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {Object.values(CURRICULUM).map(subj => {
            const avg = Math.round(subj.topics.reduce((a, t) => a + t.progress, 0) / subj.topics.length)
            const done = subj.topics.filter(t => t.progress === 100).length
            return (
              <div key={subj.id}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{subj.icon} {subj.name}</span>
                  <span style={{ fontWeight: 700, color: subj.color }}>{avg}%</span>
                </div>
                <ProgressBar value={avg} color={subj.color} height={12} />
                <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
                  Тем: {done}/{subj.topics.length} · Уроков: {subj.topics.reduce((a,t) => a + t.lessons.length, 0)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// TASKS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function TasksPanel({ onOpenLesson }) {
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
      <div style={{ maxWidth: 680 }}>
        {TASKS.map(t => <TaskCard key={t.id} task={t} onClick={onOpenLesson} />)}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// ACHIEVEMENTS PANEL
// ──────────────────────────────────────────────────────────────────────────────
export function AchievementsPanel() {
  const unlocked = ACHIEVEMENTS.filter(a => a.unlocked).length
  return (
    <div>
      <h2 className={s.pageTitle}>Достижения</h2>
      <p className={s.pageSub}>Получено {unlocked} из {ACHIEVEMENTS.length} наград</p>
      <div className={s.achProgress}>
        <ProgressBar value={Math.round(unlocked / ACHIEVEMENTS.length * 100)} color="var(--yellow)" height={10} />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--yellow)' }}>{unlocked}/{ACHIEVEMENTS.length}</span>
      </div>
      <div className={s.achGrid}>
        {ACHIEVEMENTS.map(a => <AchievementItem key={a.id} achievement={a} />)}
      </div>
    </div>
  )
}

export default SubjectsPanel
