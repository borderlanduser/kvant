/** Presenter: полоска прогресса. */
export default function ProgressBar({ value = 0, color = 'var(--orange)', height = 10 }) {
  return (
    <div className="prog-track" style={{ height }}>
      <div
        className="prog-fill"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  )
}
