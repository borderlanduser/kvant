import styles from './WeekChart.module.css'

/** Presenter: столбчатый график активности за неделю. */
export default function WeekChart({ data }) {
  const maxVal = Math.max(...data.map(d => d.math + d.ru + d.bio))

  return (
    <div>
      <div className={styles.grid}>
        {data.map((d) => {
          const total = d.math + d.ru + d.bio
          const pct   = maxVal ? (total / maxVal) * 100 : 0
          return (
            <div key={d.day} className={styles.col}>
              <div className={styles.barWrap}>
                <div
                  className={styles.bar}
                  style={{
                    height:     `${Math.max(pct, 4)}%`,
                    background: d.isToday
                      ? 'linear-gradient(180deg, var(--orange) 0%, var(--yellow) 100%)'
                      : 'linear-gradient(180deg, #e0ecf5 0%, #c8dde8 100%)',
                    boxShadow: d.isToday ? '0 4px 14px rgba(255,164,91,.35)' : 'none',
                  }}
                  title={`${total} заданий`}
                />
              </div>
              <div
                className={styles.day}
                style={d.isToday ? { color: 'var(--orange)', fontWeight: 700 } : {}}
              >
                {d.day}
              </div>
            </div>
          )
        })}
      </div>
      <div className={styles.legend}>
        <div className={styles.legendItem}><span className={styles.dot} style={{ background: 'var(--orange)' }} />Математика</div>
        <div className={styles.legendItem}><span className={styles.dot} style={{ background: 'var(--teal)' }}   />Русский</div>
        <div className={styles.legendItem}><span className={styles.dot} style={{ background: 'var(--green)' }}  />Биология</div>
      </div>
    </div>
  )
}
