import LessonModal from '../components/ui/LessonModal'
import { LESSON_QUESTION } from '../data/mockData'

/**
 * Container: LessonModalContainer
 * Связывает хук useLesson (логика) с LessonModal (UI).
 * Сам не рендерит ничего визуального.
 */
export default function LessonModalContainer({ lessonState }) {
  const { isOpen, selected, submitted, progress, isCorrect,
          close, selectAnswer, submit, next } = lessonState

  return (
    <LessonModal
      isOpen={isOpen}
      question={LESSON_QUESTION}
      selected={selected}
      submitted={submitted}
      isCorrect={isCorrect}
      progress={progress}
      onClose={close}
      onSelectAnswer={selectAnswer}
      onSubmit={submit}
      onNext={next}
    />
  )
}
