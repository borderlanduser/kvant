import { useState, useRef, useEffect } from 'react'
import { logout } from '../../api/api'
import styles from './Topbar.module.css'

export default function Topbar({ name = 'Ученик', streak = 0, xp = 0, user }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Закрыть при клике вне
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    window.location.href = '/'
  }

  // Аватар из имени
  const initials = name ? name[0].toUpperCase() : '?'

  return (
    <header className={styles.topbar}>
      <div className={styles.greeting}>
        Привет, <span className={styles.name}>{name}</span> 👋
      </div>

      <div className={styles.right}>
        <div className={styles.streakBadge}>🔥 {streak} дней подряд</div>
        <div className={styles.xpBadge}>⭐ {xp.toLocaleString()} XP</div>

        {/* Аватар + дропдаун */}
        <div className={styles.avatarWrap} ref={ref}>
          <button className={styles.avatar} onClick={() => setOpen(v => !v)}>
            {initials}
          </button>

          {open && (
            <div className={styles.dropdown}>
              <div className={styles.dropHeader}>
                <div className={styles.dropAvatar}>{initials}</div>
                <div>
                  <div className={styles.dropName}>{name}</div>
                  <div className={styles.dropRole}>{user?.role === 'parent' ? 'Родитель' : 'Ученик'}</div>
                </div>
              </div>

              <div className={styles.dropDivider} />

              <div className={styles.dropStats}>
                <div className={styles.dropStat}>
                  <span className={styles.dropStatVal}>{xp}</span>
                  <span className={styles.dropStatLabel}>XP</span>
                </div>
                <div className={styles.dropStat}>
                  <span className={styles.dropStatVal}>{streak}</span>
                  <span className={styles.dropStatLabel}>дней</span>
                </div>
                <div className={styles.dropStat}>
                  <span className={styles.dropStatVal}>{Math.floor(xp / 10)}</span>
                  <span className={styles.dropStatLabel}>задач</span>
                </div>
              </div>

              <div className={styles.dropDivider} />

              <button className={styles.dropItem} onClick={handleLogout}>
                <span>🚪</span> Выйти из аккаунта
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
