import { useCallback, useEffect, useRef } from 'react'

/** Returns a function giving the ms elapsed since `key` (usually the question id) last changed. */
export function useQuestionTimer(key: string) {
  const shownAt = useRef(performance.now())
  useEffect(() => {
    shownAt.current = performance.now()
  }, [key])
  return useCallback(() => Math.round(performance.now() - shownAt.current), [])
}
