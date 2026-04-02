import styles from './WeekChart.module.css'

export default function WeekChart({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
        <p style={{ fontSize: 13 }}>Реши первые задания — здесь появится твоя активность!</p>
      </div>
    )
  }

  const maxVal = Math.max(...data.map(d => d.tasks_completed ?? 0), 1)

  return (
    <div>
      <div className={styles.grid}>
        {data.map((d, i) => {
          const total     = d.tasks_completed ?? 0
          const heightPct = total > 0 ? Math.max((total / maxVal) * 100, 12) : 4

          return (
            <div key={i} className={styles.col}>
              {total > 0 && (
                <div className={styles.count}
                  style={{ color: d.is_today ? 'var(--orange)' : 'var(--text-muted)' }}>
                  {total}
                </div>
              )}
              <div className={styles.barWrap}>
                <div
                  className={styles.bar}
                  style={{
                    height: `${heightPct}%`,
                    background: d.is_today
                      ? 'linear-gradient(180deg, var(--orange) 0%, var(--yellow) 100%)'
                      : total > 0
                        ? 'linear-gradient(180deg, #91D9F2 0%, #5bbbd9 100%)'
                        : '#f0f4f7',
                    boxShadow: d.is_today && total > 0
                      ? '0 4px 14px rgba(255,164,91,.35)'
                      : 'none',
                  }}
                  title={`${total} заданий`}
                />
              </div>
              <div className={styles.day}
                style={d.is_today ? { color: 'var(--orange)', fontWeight: 700 } : {}}>
                {d.day}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}