import { useState, useEffect } from 'react'
import { getChildren, getChildProgress, addChild } from '../../api/api'
import ProgressBar from '../ui/ProgressBar'

export default function ParentPanel() {
  const [children,  setChildren]  = useState([])
  const [selected,  setSelected]  = useState(null)
  const [childData, setChildData] = useState(null)
  const [username,  setUsername]  = useState('')
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')

  useEffect(() => {
    loadChildren()
  }, [])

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
    if (!username) return
    setError('')
    const res = await addChild(username)
    if (res.ok) {
      setUsername('')
      loadChildren()
    } else {
      setError(res.data?.error || 'Ученик не найден')
    }
  }

  if (loading) return <div style={{ padding: 40, color: 'var(--text-light)' }}>⏳ Загрузка...</div>

  return (
    <div style={{ maxWidth: 800 }}>
      <h2 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 26, marginBottom: 6 }}>
        👨‍👧 Кабинет родителя
      </h2>
      <p style={{ color: 'var(--text-light)', marginBottom: 24 }}>
        Следите за успехами ваших детей
      </p>

      {/* Добавить ребёнка */}
      <div className="card" style={{ marginBottom: 20, padding: '20px 24px' }}>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>➕ Добавить ребёнка</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            value={username} onChange={e => setUsername(e.target.value)}
            placeholder="Логин ученика"
            style={{ flex: 1, padding: '10px 12px', borderRadius: 8,
              border: '1px solid #dfe6e9', fontSize: 14 }}
          />
          <button onClick={handleAddChild}
            style={{ padding: '10px 20px', background: 'var(--orange)',
              color: 'white', border: 'none', borderRadius: 8,
              fontWeight: 700, cursor: 'pointer' }}>
            Добавить
          </button>
        </div>
        {error && <p style={{ color: '#e74c3c', marginTop: 8, fontSize: 13 }}>{error}</p>}
      </div>

      {children.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👶</div>
          <p style={{ color: 'var(--text-light)' }}>
            Добавьте ребёнка по его логину чтобы следить за прогрессом
          </p>
        </div>
      ) : (
        <>
          {/* Список детей */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
            {children.map(c => (
              <button key={c.id} onClick={() => selectChild(c.id)}
                style={{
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

          {/* Данные ребёнка */}
          {childData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Статистика */}
              <div className="grid-3">
                {[
                  { icon: '🔥', val: childData.child.streak_days, label: 'Дней подряд' },
                  { icon: '⭐', val: childData.child.xp,          label: 'Очков XP'    },
                  { icon: '✅', val: childData.total_solved,       label: 'Задач решено' },
                ].map((s, i) => (
                  <div key={i} className="card">
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                    <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 28 }}>{s.val}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-light)' }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Прогресс по предметам */}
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
                      <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 4 }}>
                        {s.topics.length} тем изучено
                      </div>
                    </div>
                  ))
                }
              </div>

              {/* Активность за неделю */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Активность за 7 дней</span>
                </div>
                {childData.activity.length === 0
                  ? <p style={{ color: 'var(--text-light)' }}>Нет активности за эту неделю</p>
                  : childData.activity.map((a, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                      padding: '10px 0', borderBottom: '1px solid var(--bg)' }}>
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