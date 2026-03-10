import { useState, useCallback } from 'react'

/**
 * useLesson — управляет состоянием модального окна урока.
 * Логика полностью отделена от UI (Container/Presenter паттерн).
 */
export function useLesson() {
  const [isOpen,    setIsOpen]    = useState(false)
  const [selected,  setSelected]  = useState(null)   // { id, correct }
  const [submitted, setSubmitted] = useState(false)
  const [progress,  setProgress]  = useState(20)     // % прогресса урока

  const open = useCallback(() => {
    setIsOpen(true)
    setSelected(null)
    setSubmitted(false)
    setProgress(20)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  const selectAnswer = useCallback((answer) => {
    if (submitted) return
    setSelected(answer)
  }, [submitted])

  const submit = useCallback(() => {
    if (!selected || submitted) return
    setSubmitted(true)
    setProgress(40)
  }, [selected, submitted])

  const next = useCallback(() => {
    close()
  }, [close])

  const isCorrect = submitted && selected?.correct === true

  return {
    isOpen, selected, submitted, progress, isCorrect,
    open, close, selectAnswer, submit, next,
  }
}
