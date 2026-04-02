import ProgressBar from '../ui/ProgressBar'
import styles from './LessonModal.module.css'
import 'katex/dist/katex.min.css'
import katex from 'katex'

// Функция рендеринга LaTeX
const renderMath = (text) => {
  if (!text) return text
  try {
    return text.replace(/\$([^$]+)\$/g, (match, formula) => {
      return katex.renderToString(formula, { throwOnError: false })
    })
  } catch {
    return text
  }
}
export default function LessonModal({
  isOpen, loading, task, lesson, topic, selected, submitted,
  isCorrect, result, progress,
  onClose, onSelectAnswer, onSubmit, onNext,
}) {
  if (!isOpen) return null

  const ANSWER_LABELS = { a: 'А', b: 'Б', c: 'В', d: 'Г' }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        {/* Загрузка */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
            <p style={{ color: 'var(--text-light)' }}>Подбираю задание для тебя...</p>
          </div>
        )}

        {/* Нет задания */}
        {!loading && !task && (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📚</div>
            <p style={{ color: 'var(--text-light)' }}>Задания по этой теме не найдены</p>
            <button className={styles.nextBtn} onClick={onClose}>Закрыть</button>
          </div>
        )}

        {/* Вопрос */}
        {!loading && task && !submitted && (
          <>
            <div className={styles.badge}>{topic?.title ?? 'Задание'}</div>
            <h2 className={styles.title}>{lesson?.title ?? ''}</h2>

            <div className={styles.questionBox}>
            <strong className={styles.equation}
              dangerouslySetInnerHTML={{ __html: renderMath(task.question) }}
            />           
             </div>

            <div className={styles.answersGrid}>
              {Object.entries(task.options ?? {}).map(([key, text]) => (
                <button
                  key={key}
                  className={`${styles.answerBtn} ${selected === key ? styles.selected : ''}`}
                  onClick={() => onSelectAnswer(key)}
                >
                  <span style={{
                    display: 'inline-block', width: 24, height: 24,
                    borderRadius: '50%', background: 'var(--bg)',
                    lineHeight: '24px', textAlign: 'center',
                    marginRight: 8, fontWeight: 700, fontSize: 12,
                  }}>
                    {ANSWER_LABELS[key]}
                  </span>
                  <span dangerouslySetInnerHTML={{ __html: renderMath(text) }} />
                </button>
              ))}
            </div>

            <div className={styles.footer}>
              <div className={styles.progWrap}>
                <div className={styles.progLabel}>Прогресс по теме: {progress}%</div>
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

        {/* Результат */}
        {!loading && task && submitted && (
          <div className={styles.result}>
            <div className={styles.resultEmoji}>{isCorrect ? '🎉' : '🤔'}</div>
            <div className={styles.resultTitle}>
              {isCorrect ? 'Правильно!' : 'Не совсем верно...'}
            </div>

            {/* Объяснение */}
            {result?.explanation && (
              <div style={{
                background: isCorrect ? '#EDFAF3' : '#FFF3E8',
                border: `2px solid ${isCorrect ? '#51C878' : '#FFA45B'}`,
                borderRadius: 12, padding: '14px 18px',
                marginBottom: 16, textAlign: 'left',
              }}>
                <strong style={{ fontSize: 13 }}>
                  {isCorrect ? '✅ Объяснение:' : '💡 Разбор ошибки:'}
                </strong>
                <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--text)' }}>
                  {result.explanation}
                </p>
              </div>
            )}

            {/* Повышение уровня */}
            {result?.level_up && (
              <div style={{
                background: 'linear-gradient(135deg, #FFFBE8, #FFF3E8)',
                border: '2px solid #F4B51E',
                borderRadius: 12, padding: '16px 18px',
                marginBottom: 16, textAlign: 'center',
              }}>
                <div style={{ fontSize: 36, marginBottom: 6 }}>🏆</div>
                <div style={{ fontFamily: 'Manrope', fontWeight: 800, fontSize: 18, color: '#F4B51E' }}>
                  Уровень {result.level} разблокирован!
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-light)', margin: '4px 0 0' }}>
                  Тема освоена! Теперь задания станут сложнее 🚀
                </p>
              </div>
            )}

            {/* XP */}
            {isCorrect && result?.xp_earned > 0 && (
              <div style={{
                background: '#FFFBE8', border: '2px solid #F4B51E',
                borderRadius: 12, padding: '10px 18px',
                marginBottom: 16, fontWeight: 700, color: '#F4B51E',
              }}>
                ⭐ +{result.xp_earned} XP заработано!
              </div>
            )}

            {/* Видео при ошибке */}
            {!isCorrect && result?.error_help && (
              <div style={{
                background: '#E8F4FD', border: '2px solid #91D9F2',
                borderRadius: 12, padding: '14px 18px',
                marginBottom: 16, textAlign: 'left',
              }}>
                <strong style={{ fontSize: 13 }}>🎬 Посмотри урок по этой теме:</strong>
                <p style={{ margin: '6px 0 10px', fontSize: 13, color: 'var(--text-light)' }}>
                  {result.error_help.message}
                </p>
                <div style={{ borderRadius: 8, overflow: 'hidden', aspectRatio: '16/9' }}>
                  <iframe
                    width="100%"
                    height="100%"
                    src={result.error_help.video_url}
                    title={result.error_help.topic}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                    allowFullScreen
                  />
                </div>
                {result.error_help.theory && (
                  <div style={{
                    marginTop: 10, padding: '10px 12px',
                    background: 'white', borderRadius: 8,
                    fontSize: 13, color: 'var(--text)', lineHeight: 1.6,
                  }}>
                    <strong>📖 Теория:</strong>
                    <p style={{ margin: '4px 0 0' }}>{result.error_help.theory}</p>
                  </div>
                )}
              </div>
            )}

            <button className={styles.nextBtn} onClick={onNext}>
              {isCorrect ? 'Следующее задание →' : 'Попробовать снова →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}