import { useState, useCallback, useRef } from 'react'
import { getAITask, submitAIAnswer } from '../api/api'

export function useLesson() {
  const [isOpen,    setIsOpen]    = useState(false)
  const [task,      setTask]      = useState(null)
  const [lesson,    setLesson]    = useState(null)
  const [topic,     setTopic]     = useState(null)
  const [selected,  setSelected]  = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [progress,  setProgress]  = useState(0)

  // Храним историю вопросов по каждой теме отдельно
  const askedByTopic = useRef({})  // { topicId: [question1, question2, ...] }

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  const loadTask = useCallback(async (topicId) => {
    setLoading(true)

    // Берём историю для этой темы
    const asked = askedByTopic.current[topicId] ?? []

    const data = await getAITask(topicId, asked)
    setLoading(false)

    if (data) {
      if (data.source === 'yandex_gpt') {
        // Добавляем вопрос в историю этой темы
        askedByTopic.current[topicId] = [...asked, data.question]

        setTask({
          id:            data.real_task_id ?? null,
          question:      data.question,
          options:       data.options,
          xp_reward:     10,
          difficulty:    3,
          ai_generated:  true,
          correct_index: data.correct_index,
          explanation:   data.explanation,
          topicId,
        })
        setTopic({ id: data.topic_id, title: data.topic_title })
        setLesson(null)
      } else {
        setTask({ ...data.task, ai_generated: false, topicId })
        setLesson(data.lesson)
        setTopic(data.topic)
      }
    }
  }, [])

  const open = useCallback(async (topicId) => {
    setIsOpen(true)
    setSelected(null)
    setSubmitted(false)
    setResult(null)
    setTask(null)
    setLesson(null)
    if (!topicId) return
    await loadTask(topicId)
  }, [loadTask])

  const selectAnswer = useCallback((answer) => {
    if (submitted) return
    setSelected(answer)
  }, [submitted])

  const submit = useCallback(async () => {
    if (!selected || submitted || !task) return
    setSubmitted(true)

    const isCorrect = selected === task.correct_index
    const topicId   = topic?.id ?? task.topicId

    const saved = await submitAIAnswer(topicId, isCorrect, task.question, task.id)

    setResult({
      is_correct:   isCorrect,
      explanation:  task.explanation,
      xp_earned:    saved?.xp_earned ?? (isCorrect ? 10 : 0),
      progress_now: saved?.progress_now ?? progress,
    })
    if (saved?.progress_now != null) setProgress(saved.progress_now)

  }, [selected, submitted, task, topic, progress])

  const next = useCallback(async () => {
    if (topic?.id) {
      setSelected(null)
      setSubmitted(false)
      setResult(null)
      setTask(null)
      await loadTask(topic.id)
    } else {
      close()
    }
  }, [topic, loadTask, close])

  const isCorrect = result?.is_correct ?? false

  return {
    isOpen, task, lesson, topic, selected, submitted,
    progress, isCorrect, result, loading,
    open, close, selectAnswer, submit, next,
  }
}