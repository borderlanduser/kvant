import LessonModal from '../components/ui/LessonModal'

export default function LessonModalContainer({ lessonState, onComplete }) {
  const { isOpen, task, lesson, topic, selected, submitted,
          progress, isCorrect, result, loading,
          close, selectAnswer, submit, next } = lessonState

  const handleClose = () => {
    close()
    onComplete?.()  // обновляем только при закрытии
  }

  const handleNext = () => {
    next()
    // НЕ вызываем onComplete здесь — только при закрытии
  }

  return (
    <LessonModal
      isOpen={isOpen}
      loading={loading}
      task={task}
      lesson={lesson}
      topic={topic}
      selected={selected}
      submitted={submitted}
      isCorrect={isCorrect}
      result={result}
      progress={progress}
      onClose={handleClose}
      onSelectAnswer={selectAnswer}
      onSubmit={submit}
      onNext={handleNext}
    />
  )
}