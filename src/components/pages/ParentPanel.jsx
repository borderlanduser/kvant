import { useState, useEffect } from 'react'
import { getChildren, getChildProgress, addChild, getInviteCode, regenerateInviteCode } from '../../api/api'
import ProgressBar from '../ui/ProgressBar'

export default function ParentPanel({ user }) {
  const [children,  setChildren]  = useState([])
  const [selected,  setSelected]  = useState(null)
  const [childData, setChildData] = useState(null)
  const [code,      setCode]      = useState('')
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [inviteCode, setInviteCode] = useState(null)
  const [codeLoading, setCodeLoading] = useState(false)

  useEffect(() => { loadChildren() }, [])

  // Если ученик — показываем его код приглашения
  useEffect(() => {
    if (user?.role === 'student') {
      getInviteCode().then(d => { if (d) setInviteCode(d.invite_code) })
    }
  }, [user])

  const loadChildren = async () => {
    setLoading(true)
    const data = await getChildren()
    setChildren(data)
    setLoading(false)
    if (data.length > 0) selectChild(data[0].id)
  }

  const selectChild = async (id) => {
    setSelected(id)
    const data = await getChildProgress(id)
    setChildData(data)
  }

  const handleAddChild = async () => {
    if (!code || code.length !== 6) {
      setError('Введи 6-значный код')
      return
    }
    setError('')
    const res = await addChild(code)
    if (res.ok) {
      setCode('')
      loadChildren()
    } else {
      setError(res.data?.error || 'Неверный код')
    }
  }

  const handleRegenerate = async () => {
    setCodeLoading(true)
    const data = await regenerateInviteCode()
    if (data) setInviteCode(data.invite_code)
    setCodeLoading(false)
  }

  // ── Блок для ученика — показываем его код ──────────────────────────────
  if (user?.role === 'student') {
    return (
      <div style={{ maxWidth: 500 }}>
        <h2 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 26, marginBottom: 6 }}>
          🔑 Код для родителя
        </h2>
        <p style={{ color: 'var(--text-light)', marginBottom: 24 }}>
          Поделись этим кодом с родителем — он введёт его в своём кабинете
        </p>
        <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <div style={{ fontSize: 14, color: 'var(--text-light)', marginBottom: 12 }}>
            Твой код приглашения
          </div>
          <div style={{
            fontFamily: 'Manrope', fontWeight: 800, fontSize: 48,
            letterSpacing: 12, color: 'var(--orange)',
            background: 'var(--bg)', borderRadius: 16, padding: '20px 32px',
            marginBottom: 20, display: 'inline-block',
          }}>
            {inviteCode ?? '...'}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 20 }}>
            Родитель вводит этот код в разделе "Мои дети"
          </p>
          <button onClick={handleRegenerate} disabled={codeLoading} style={{
            padding: '10px 20px', background: 'var(--bg)',
            border: '1.5px solid var(--card-bg)', borderRadius: 10,
            fontWeight: 700, cursor: 'pointer', fontSize: 13,
            color: 'var(--text-light)',
          }}>
            {codeLoading ? 'Обновляю...' : '🔄 Обновить код'}
          </button>
        </div>
      </div>
    )
  }

  // ── Кабинет родителя ───────────────────────────────────────────────────
  if (loading) return <div style={{ padding: 40, color: 'var(--text-light)' }}>⏳ Загрузка...</div>

  return (
    <div style={{ maxWidth: 800 }}>
      <h2 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 26, marginBottom: 6 }}>
        👨‍👧 Кабинет родителя
      </h2>
      <p style={{ color: 'var(--text-light)', marginBottom: 24 }}>
        Следите за успехами ваших детей
      </p>

      {/* Добавить ребёнка по коду */}
      <div className="card" style={{ marginBottom: 20, padding: '20px 24px' }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>➕ Добавить ребёнка</div>
        <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 12 }}>
          Попроси ребёнка открыть раздел "Код для родителя" в своём кабинете и введи его 6-значный код
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            maxLength={6}
            style={{
              flex: 1, padding: '10px 12px', borderRadius: 8,
              border: '1px solid #dfe6e9', fontSize: 22,
              fontFamily: 'Manrope', fontWeight: 700,
              letterSpacing: 8, textAlign: 'center',
            }}
          />
          <button onClick={handleAddChild} style={{
            padding: '10px 20px', background: 'var(--orange)',
            color: 'white', border: 'none', borderRadius: 8,
            fontWeight: 700, cursor: 'pointer',
          }}>
            Добавить
          </button>
        </div>
        {error && <p style={{ color: '#e74c3c', marginTop: 8, fontSize: 13 }}>{error}</p>}
      </div>

      {children.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👶</div>
          <p style={{ color: 'var(--text-light)' }}>
            Добавьте ребёнка по его коду приглашения
          </p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
            {children.map(c => (
              <button key={c.id} onClick={() => selectChild(c.id)} style={{
                padding: '10px 20px', borderRadius: 100,
                border: '2px solid',
                borderColor: selected === c.id ? 'var(--orange)' : 'var(--bg)',
                background: selected === c.id ? '#FFF3E8' : 'white',
                fontWeight: 700, cursor: 'pointer', fontSize: 14,
              }}>
                👤 {c.first_name || c.username}
              </button>
            ))}
          </div>

          {childData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-3">
                {[
                  { icon: '🔥', val: childData.child.streak_days, label: 'Дней подряд' },
                  { icon: '⭐', val: childData.child.xp,          label: 'Очков XP' },
                  { icon: '✅', val: childData.total_solved,       label: 'Задач решено' },
                ].map((s, i) => (
                  <div key={i} className="card">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 28 }}>{s.val}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title">Прогресс по предметам</span>
                </div>
                {childData.subjects.length === 0
                  ? <p style={{ color: 'var(--text-light)' }}>Ещё нет данных</p>
                  : childData.subjects.map((s, i) => (
                    <div key={i} style={{ marginBottom: 18 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontWeight: 700 }}>{s.icon} {s.name}</span>
                        <span style={{ fontWeight: 700, color: s.color }}>{s.avg_progress}%</span>
                      </div>
                      <ProgressBar value={s.avg_progress} color={s.color} height={10} />
                    </div>
                  ))
                }
              </div>

              {/* Слабые темы */}
              {childData.weak_topics?.length > 0 && (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">⚠️ Нужно подтянуть</span>
                  </div>
                  {childData.weak_topics.map((w, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between',
                      padding: '10px 0', borderBottom: '1px solid var(--bg)',
                    }}>
                      <span style={{ fontSize: 14 }}>📚 {w.topic} — {w.subject}</span>
                      <span style={{ fontSize: 14, color: '#e74c3c', fontWeight: 700 }}>
                        {w.errors} ошибок
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="card">
                <div className="card-header">
                  <span className="card-title">Активность за 14 дней</span>
                </div>
                {childData.activity.length === 0
                  ? <p style={{ color: 'var(--text-light)' }}>Нет активности</p>
                  : childData.activity.map((a, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between',
                      padding: '10px 0', borderBottom: '1px solid var(--bg)',
                    }}>
                      <span style={{ fontSize: 14 }}>📅 {a.date}</span>
                      <span style={{ fontSize: 14 }}>✅ {a.tasks_completed} задач</span>
                      <span style={{ fontSize: 14, color: 'var(--orange)' }}>⭐ +{a.xp_earned} XP</span>
                    </div>
                  ))
                }
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}