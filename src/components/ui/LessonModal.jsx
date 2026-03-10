import ProgressBar from '../ui/ProgressBar'
import styles from './LessonModal.module.css'

/**
 * Presenter: модальное окно урока.
 * Получает всё состояние и обработчики через props.
 */
export default function LessonModal({
  isOpen, question, selected, submitted, isCorrect, progress,
  onClose, onSelectAnswer, onSubmit, onNext,
}) {
  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        {/* ── Question state ── */}
        {!submitted && (
          <>
            <div className={styles.badge}>{question.subject}</div>
            <h2 className={styles.title}>{question.title}</h2>
            <p className={styles.meta}>{question.meta}</p>

            <div className={styles.questionBox}>
              <strong className={styles.equation}>{question.question}</strong>
              <br /><span style={{ fontSize: 14, color: 'var(--text-light)' }}>{question.hint}</span>
            </div>

            <div className={styles.answersGrid}>
              {question.answers.map(ans => (
                <button
                  key={ans.id}
                  className={`${styles.answerBtn} ${selected?.id === ans.id ? styles.selected : ''}`}
                  onClick={() => onSelectAnswer(ans)}
                >
                  {ans.text}
                </button>
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.progWrap}>
                <div className={styles.progLabel}>Прогресс урока</div>
                <ProgressBar value={progress} height={6} />
              </div>
              <button
                className={styles.submitBtn}
                onClick={onSubmit}
                disabled={!selected}
              >
                Проверить
              </button>
            </div>
          </>
        )}

        {/* ── Result state ── */}
        {submitted && (
          <div className={styles.result}>
            <div className={styles.resultEmoji}>{isCorrect ? '🎉' : '🤔'}</div>
            <div className={styles.resultTitle}>{isCorrect ? 'Правильно!' : 'Почти верно!'}</div>
            <div className={styles.resultSub}>
              {isCorrect ? question.explanation : question.wrongExplanation}
            </div>
            <div className={styles.resultStars}>{isCorrect ? '⭐⭐⭐' : '⭐⭐'}</div>
            <button className={styles.nextBtn} onClick={onNext}>
              Следующее задание →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
