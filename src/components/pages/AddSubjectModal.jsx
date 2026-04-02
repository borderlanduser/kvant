import { useState, useEffect } from 'react'

const BASE_URL = 'http://127.0.0.1:8000/api'
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('access_token')}`,
})

const SUBJECT_META = {
  'Математика':   { icon: '🔢', color: '#FFA45B', bg: '#FFF3E8' },
  'Русский язык': { icon: '📖', color: '#91D9F2', bg: '#E8F4FD' },
  'Биология':     { icon: '🔬', color: '#51C878', bg: '#EDFAF3' },
  'Физика':       { icon: '⚡', color: '#F4B51E', bg: '#FFFBE8' },
  'История':      { icon: '🏛️', color: '#A29BFE', bg: '#F0EEFF' },
  'География':    { icon: '🌍', color: '#74B9FF', bg: '#EBF5FF' },
  'Химия':        { icon: '⚗️', color: '#FD79A8', bg: '#FFF0F5' },
  'Английский':   { icon: '🇬🇧', color: '#6C5CE7', bg: '#F0EEFF' },
  'Информатика':  { icon: '💻', color: '#00B894', bg: '#EDFAF3' },
  'Литература':   { icon: '📝', color: '#E17055', bg: '#FFF3EE' },
}

export default function AddSubjectModal({ enrolledIds = [], onClose, onSave }) {
  const [allSubjects, setAllSubjects] = useState([])
  const [selected,    setSelected]    = useState(new Set(enrolledIds))
  const [loading,     setLoading]     = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [error,       setError]       = useState('')

  useEffect(() => {
    fetch(`${BASE_URL}/subjects/all/`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => {
        const list = data.results ?? (Array.isArray(data) ? data : [])
        setAllSubjects(list)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')

    // Новые предметы (которых не было)
    const toEnroll = [...selected].filter(id => !enrolledIds.includes(id))
    // Удалённые предметы
    const toRemove = enrolledIds.filter(id => !selected.has(id))

    try {
      // Подписываемся на новые
      if (toEnroll.length > 0) {
        await fetch(`${BASE_URL}/subjects/enroll/`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({ subject_ids: toEnroll }),
        })
      }
      // Отписываемся от удалённых
      for (const id of toRemove) {
        await fetch(`${BASE_URL}/subjects/enroll/${id}/`, {
          method: 'DELETE',
          headers: authHeaders(),
        })
      }
      onSave()
    } catch {
      setError('Ошибка при сохранении. Попробуй ещё раз.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modal}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 22, marginBottom: 4 }}>
              📚 Выбери предметы
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-light)', margin: 0 }}>
              Выбрано: {selected.size} из {allSubjects.length}
            </p>
          </div>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-light)' }}>
            ⏳ Загрузка предметов...
          </div>
        )}

        {/* Subjects grid */}
        {!loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 24, maxHeight: '50vh', overflowY: 'auto', paddingRight: 4 }}>
            {allSubjects.map(subj => {
              const meta    = SUBJECT_META[subj.name] ?? { icon: subj.icon ?? '📚', color: '#FFA45B', bg: '#FFF3E8' }
              const checked = selected.has(subj.id)
              return (
                <div
                  key={subj.id}
                  onClick={() => toggle(subj.id)}
                  style={{
                    background:  checked ? meta.bg : 'var(--bg)',
                    border:      `2px solid ${checked ? meta.color : 'transparent'}`,
                    borderRadius: 14, padding: '18px 12px',
                    textAlign: 'center', cursor: 'pointer',
                    transition: 'all .18s',
                    position: 'relative',
                  }}
                >
                  {/* Checkmark */}
                  {checked && (
                    <div style={{
                      position: 'absolute', top: 8, right: 8,
                      width: 20, height: 20, borderRadius: '50%',
                      background: meta.color, color: 'white',
                      fontSize: 11, fontWeight: 800,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>✓</div>
                  )}
                  <div style={{ fontSize: 36, marginBottom: 8 }}>{meta.icon}</div>
                  <div style={{ fontFamily: 'Manrope', fontWeight: 700, fontSize: 13, color: checked ? meta.color : 'var(--text)' }}>
                    {subj.name}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {error && (
          <p style={{ color: '#e74c3c', fontSize: 13, marginBottom: 12 }}>{error}</p>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} style={btnSecondary}>Отмена</button>
          <button
            onClick={handleSave}
            disabled={saving || selected.size === 0}
            style={{ ...btnPrimary, opacity: saving || selected.size === 0 ? 0.5 : 1 }}
          >
            {saving ? 'Сохраняю...' : `Сохранить (${selected.size})`}
          </button>
        </div>
      </div>
    </div>
  )
}

const overlay = {
  position: 'fixed', inset: 0, zIndex: 300,
  background: 'rgba(45,52,54,.65)', backdropFilter: 'blur(6px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
}
const modal = {
  background: 'white', borderRadius: 24, width: '100%', maxWidth: 560,
  padding: 32, position: 'relative',
}
const closeBtn = {
  width: 36, height: 36, borderRadius: 10, background: 'var(--bg)',
  border: 'none', fontSize: 18, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}
const btnPrimary = {
  flex: 1, padding: '13px 24px', background: 'var(--orange)', color: 'white',
  border: 'none', borderRadius: 12, fontFamily: 'Manrope', fontWeight: 700,
  fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 16px rgba(255,164,91,.3)',
}
const btnSecondary = {
  padding: '13px 20px', background: 'var(--bg)', color: 'var(--text)',
  border: '2px solid var(--card-bg)', borderRadius: 12, fontFamily: 'Manrope',
  fontWeight: 700, fontSize: 15, cursor: 'pointer',
}
