import { useState, useCallback } from 'react'
import { getAITask, submitAnswer, submitAIAnswer } from '../api/api'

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

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])
const [askedQuestions, setAskedQuestions] = useState([])

const loadTask = useCallback(async (topicId) => {
  setLoading(true)
  const data = await getAITask(topicId, askedQuestions)
  setLoading(false)
  if (data) {
    if (data.source === 'yandex_gpt') {
        setAskedQuestions(prev => [...prev, data.question])
        setTask({
          id:            data.real_task_id ?? null,
          question:      data.question,
          options:       data.options,
          xp_reward:     10,
          difficulty:    3,
          ai_generated:  !data.real_task_id,
          correct_index: data.correct_index,
          explanation:   data.explanation,
        })
        setTopic({ id: data.topic_id, title: data.topic_title })
        setLesson(null)
      } else {
      setTask(data.task)
      setLesson(data.lesson)
      setTopic(data.topic)
    }
  }
}, [askedQuestions])
  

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
    console.log('DEBUG task.id:', task.id, 'ai_generated:', task.ai_generated)
    // Если есть real_task_id — отправляем как обычное задание
    if (!task.ai_generated && task.id) {
      const data = await submitAnswer(task.id, selected)
      if (data) {
        setResult(data)
        setProgress(data.progress_now ?? 0)
      }
      return
    }

    // Fallback для заданий без ID
    const isCorrect = selected === task.correct_index
    const saved = await submitAIAnswer(topic?.id, isCorrect, task.question, task.id)
    setResult({
      is_correct:   isCorrect,
      explanation:  task.explanation,
      xp_earned:    saved?.xp_earned ?? (isCorrect ? 10 : 0),
      progress_now: saved?.progress_now ?? progress,
    })
    if (saved?.progress_now) setProgress(saved.progress_now)

    
  }, [selected, submitted, task, progress])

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
