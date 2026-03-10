import { useState, useCallback } from 'react'

/**
 * useFaq — управляет открытием/закрытием элементов аккордеона FAQ.
 */
export function useFaq() {
  const [openId, setOpenId] = useState(null)

  const toggle = useCallback((id) => {
    setOpenId(prev => (prev === id ? null : id))
  }, [])

  return { openId, toggle }
}
