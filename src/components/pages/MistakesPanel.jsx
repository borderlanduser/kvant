import { useState, useEffect } from 'react'
import { getMistakes, getAITask, submitAIAnswer } from '../../api/api'

export default function MistakesPanel({ onOpenLesson, onRefresh }) {
  const [data,        setData]        = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [filter,      setFilter]      = useState('all')
  const [expandedSubj, setExpandedSubj] = useState({})
  const [practicing,  setPracticing]  = useState(null)  // {mistake, task, selected, submitted, result}

  const loadMistakes = () => {
    setLoading(true)
    getMistakes().then(d => { setData(d); setLoading(false) })
  }

  useEffect(() => { loadMistakes() }, [])
  useEffect(() => { if (onRefresh) loadMistakes() }, [onRefresh])

  // Начать повторение конкретного задания
  const startPractice = async (mistake) => {
    setPracticing({ mistake, task: null, selected: null, submitted: false, result: null, loading: true })
    const data = await getAITask(mistake.topic_id, [mistake.question])
    if (data) {
      setPracticing(prev => ({
        ...prev,
        loading: false,
        task: data.source === 'yandex_gpt' ? {
          question: data.question,
          options: data.options,
          correct_index: data.correct_index,
          explanation: data.explanation,
          ai_generated: true,
        } : data.task,
        topicId: mistake.topic_id,
      }))
    }
  }

  const selectAnswer = (key) => {
    if (practicing?.submitted) return
    setPracticing(prev => ({ ...prev, selected: key }))
  }

  const submitPractice = async () => {
  if (!practicing?.selected || practicing.submitted) return
  const { task, selected, topicId, mistake } = practicing
  const isCorrect = selected === task.correct_index
  
  const saved = await submitAIAnswer(topicId, isCorrect, task.question)
  
  setPracticing(prev => ({
    ...prev,
    submitted: true,
    result: { isCorrect, explanation: task.explanation, xp: saved?.xp_earned ?? 0 }
  }))

  if (isCorrect) {
  // Обновляем локально сразу
  setData(prev => {
    if (!prev) return prev
    const updated = prev.mistakes.map(m => 
      m.topic_id === practicing.mistake.topic_id 
        ? { ...m, solved_after: true }
        : m
    )
    const unsolved = updated.filter(m => !m.solved_after).length
    return { ...prev, mistakes: updated, unsolved }
  })
  setTimeout(() => loadMistakes(), 2000)
}
}

  const closePractice = () => {
  setPracticing(null)
  loadMistakes()  // перезагружаем при закрытии
}   

  if (loading) return <div style={{ padding: 40, color: 'var(--text-light)' }}>⏳ Загрузка...</div>

  const mistakes = data?.mistakes ?? []
  const filtered = filter === 'unsolved' ? mistakes.filter(m => !m.solved_after) : mistakes

  // Группируем по предметам
  const grouped = {}
  filtered.forEach(m => {
    const key = m.subject
    if (!grouped[key]) grouped[key] = { icon: m.subject_icon, topics: {} }
    if (!grouped[key].topics[m.topic]) grouped[key].topics[m.topic] = []
    grouped[key].topics[m.topic].push(m)
  })

  const ANSWER_LABELS = { a: 'А', b: 'Б', c: 'В', d: 'Г' }

  return (
    <div>
      <h2 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 26, marginBottom: 6 }}>
        📝 Работа над ошибками
      </h2>
      <p style={{ color: 'var(--text-light)', marginBottom: 20 }}>
        Разбор заданий где были ошибки — исправь их чтобы двигаться вперёд!
      </p>

      {/* Статистика */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { icon: '❌', val: data?.total ?? 0,    label: 'Всего ошибок',    bg: '#FFF0EF' },
          { icon: '🔄', val: data?.unsolved ?? 0, label: 'Нужно повторить', bg: '#FFF3E8' },
          { icon: '✅', val: (data?.total ?? 0) - (data?.unsolved ?? 0), label: 'Исправлено', bg: '#EDFAF3' },
        ].map((s, i) => (
          <div key={i} className="card">
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 28 }}>{s.val}</div>
            <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Фильтр */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[['all', 'Все ошибки'], ['unsolved', 'Нужно повторить']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            padding: '8px 18px', borderRadius: 100, border: '2px solid',
            borderColor: filter === val ? 'var(--orange)' : 'var(--bg)',
            background: filter === val ? '#FFF3E8' : 'white',
            fontWeight: 700, cursor: 'pointer', fontSize: 13,
          }}>{label}</button>
        ))}
      </div>

      {/* Модалка повторения */}
      {practicing && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: 'white', borderRadius: 20, padding: 32,
            maxWidth: 560, width: '100%', maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18 }}>
                🔄 Повторение задания
              </h3>
              <button onClick={closePractice} style={{
                background: 'var(--bg)', border: 'none', borderRadius: 8,
                width: 32, height: 32, cursor: 'pointer', fontSize: 16,
              }}>✕</button>
            </div>

            {practicing.loading ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
                <p style={{ color: 'var(--text-light)' }}>Генерирую похожее задание...</p>
              </div>
            ) : practicing.submitted ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>
                  {practicing.result.isCorrect ? '🎉' : '🤔'}
                </div>
                <h3 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 22, marginBottom: 12 }}>
                  {practicing.result.isCorrect ? 'Правильно! Ошибка исправлена!' : 'Не совсем верно...'}
                </h3>
                {practicing.result.explanation && (
                  <div style={{
                    background: practicing.result.isCorrect ? '#EDFAF3' : '#FFF3E8',
                    border: `2px solid ${practicing.result.isCorrect ? '#51C878' : '#FFA45B'}`,
                    borderRadius: 12, padding: '14px 18px', marginBottom: 16, textAlign: 'left',
                  }}>
                    <strong>💡 {practicing.result.isCorrect ? 'Объяснение:' : 'Разбор:'}</strong>
                    <p style={{ margin: '6px 0 0', fontSize: 14 }}>{practicing.result.explanation}</p>
                  </div>
                )}
                {practicing.result.isCorrect && (
                  <div style={{
                    background: '#FFFBE8', border: '2px solid #F4B51E',
                    borderRadius: 12, padding: '10px 18px', marginBottom: 16,
                    fontWeight: 700, color: '#F4B51E',
                  }}>
                    ⭐ +{practicing.result.xp} XP заработано!
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  {!practicing.result.isCorrect && (
                    <button onClick={() => startPractice(practicing.mistake)} style={{
                      padding: '12px 24px', background: 'var(--orange)', color: 'white',
                      border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer',
                    }}>Попробовать снова</button>
                  )}
                  <button onClick={closePractice} style={{
                    padding: '12px 24px', background: practicing.result.isCorrect ? 'var(--green)' : 'var(--bg)',
                    color: practicing.result.isCorrect ? 'white' : 'var(--text)',
                    border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer',
                  }}>
                    {practicing.result.isCorrect ? 'Отлично! Закрыть →' : 'Закрыть'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p style={{ color: 'var(--text-light)', fontSize: 13, marginBottom: 16 }}>
                  Похожее задание по теме «{practicing.mistake.topic}»
                </p>
                <div style={{
                  background: 'var(--bg)', borderRadius: 12,
                  padding: '16px 20px', marginBottom: 20,
                }}>
                  <strong style={{ fontSize: 17 }}>{practicing.task?.question}</strong>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
                  {Object.entries(practicing.task?.options ?? {}).map(([key, text]) => (
                    <button key={key} onClick={() => selectAnswer(key)} style={{
                      padding: '12px 16px', borderRadius: 10, textAlign: 'left',
                      background: practicing.selected === key ? '#FFF3E8' : 'var(--bg)',
                      border: `2px solid ${practicing.selected === key ? 'var(--orange)' : 'transparent'}`,
                      fontWeight: 600, cursor: 'pointer', fontSize: 14,
                    }}>
                      <span style={{
                        display: 'inline-block', width: 22, height: 22,
                        borderRadius: '50%', background: 'white',
                        lineHeight: '22px', textAlign: 'center',
                        marginRight: 8, fontWeight: 700, fontSize: 11,
                      }}>{ANSWER_LABELS[key]}</span>
                      {text}
                    </button>
                  ))}
                </div>
                <button onClick={submitPractice} disabled={!practicing.selected} style={{
                  width: '100%', padding: '14px', background: 'var(--orange)',
                  color: 'white', border: 'none', borderRadius: 12,
                  fontWeight: 700, fontSize: 15, cursor: 'pointer',
                  opacity: practicing.selected ? 1 : 0.4,
                }}>
                  Проверить
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Список сгруппированный */}
      {Object.keys(grouped).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
          <p style={{ color: 'var(--text-light)' }}>
            {filter === 'unsolved' ? 'Все ошибки исправлены!' : 'Ошибок пока нет!'}
          </p>
        </div>
      ) : (
        Object.entries(grouped).map(([subject, data]) => (
          <div key={subject} className="card" style={{ marginBottom: 16 }}>
            {/* Заголовок предмета */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <span style={{ fontSize: 28 }}>{data.icon}</span>
              <h3 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18, margin: 0 }}>
                {subject}
              </h3>
              <span style={{
                marginLeft: 'auto', background: 'var(--bg)',
                borderRadius: 100, padding: '4px 12px', fontSize: 12, fontWeight: 700,
              }}>
                {Object.values(data.topics).flat().length} ошибок
              </span>
            </div>

            {/* Темы */}
            {Object.entries(data.topics).map(([topic, topicMistakes]) => (
              <div key={topic} style={{ marginBottom: 12 }}>
                <button onClick={() => setExpandedSubj(prev => ({
                  ...prev, [`${subject}-${topic}`]: !prev[`${subject}-${topic}`]
                }))} style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '10px 14px', background: 'var(--bg)',
                  border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 14,
                }}>
                  <span>📚 {topic}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-light)' }}>
                      {topicMistakes.filter(m => !m.solved_after).length} нужно повторить
                    </span>
                    {expandedSubj[`${subject}-${topic}`] ? '▲' : '▼'}
                  </span>
                </button>

                {expandedSubj[`${subject}-${topic}`] && (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {topicMistakes.map((m, i) => (
                      <div key={i} style={{
                        padding: '14px 16px', borderRadius: 10,
                        background: m.solved_after ? '#F0FFF6' : '#FFFAF5',
                        border: `1.5px solid ${m.solved_after ? '#51C878' : '#FFA45B'}`,
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontWeight: 600, fontSize: 14, flex: 1, marginRight: 12 }}>
                            {m.question}
                          </span>
                          <span style={{
                            fontSize: 11, fontWeight: 700, padding: '3px 8px',
                            borderRadius: 100, whiteSpace: 'nowrap',
                            background: m.solved_after ? '#EDFAF3' : '#FFF3E8',
                            color: m.solved_after ? '#51C878' : '#FFA45B',
                          }}>
                            {m.solved_after ? '✅ Исправлено' : '🔄 Не исправлено'}
                          </span>
                        </div>

                        {/* Мой ответ vs правильный */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                          <span style={{
                            fontSize: 12, padding: '4px 10px', borderRadius: 8,
                            background: '#FFF0EF', color: '#e74c3c', fontWeight: 600,
                          }}>
                            ✗ Мой: {m.options[m.my_answer]}
                          </span>
                          <span style={{
                            fontSize: 12, padding: '4px 10px', borderRadius: 8,
                            background: '#EDFAF3', color: '#27ae60', fontWeight: 600,
                          }}>
                            ✓ Правильно: {m.options[m.correct_answer]}
                          </span>
                        </div>

                        {m.explanation && (
                          <div style={{
                            fontSize: 12, color: 'var(--text-light)',
                            marginBottom: 10, lineHeight: 1.5,
                          }}>
                            💡 {m.explanation}
                          </div>
                        )}

                        {!m.solved_after && (
                          <button onClick={() => startPractice(m)} style={{
                            padding: '8px 16px', background: 'var(--orange)', color: 'white',
                            border: 'none', borderRadius: 8, fontWeight: 700,
                            cursor: 'pointer', fontSize: 12,
                          }}>
                            🔄 Исправить эту ошибку
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  )
}