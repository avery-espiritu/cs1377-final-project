import { useEffect, useRef } from 'react'
import { flushEvents, logEvent } from './log.ts'
import { parseLessonScreen } from './progress.ts'
import { saveProgress } from './persist.ts'
import type { ScreenId, StudyState } from './types.ts'

const IDLE_MS = 30_000

/** Screen-enter/exit logging, progress saves, idle and visibility events. No-ops when persist is false. */
export function useSessionEffects(state: StudyState, uid: string | null, persist: boolean, active: boolean) {
  const screenRef = useRef<ScreenId | null>(null)
  const rereadCount = useRef(state.rereads.length)
  const retakeCount = useRef(state.quizRetakes.length)
  const idle = useRef(false)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!persist || !active || !uid) return

    const previous = screenRef.current
    const screenChanged = Boolean(previous && previous !== state.screen)
    // Advance the ref before any save so a sync throw cannot leave navigation stuck.
    screenRef.current = state.screen

    if (screenChanged && previous) {
      logEvent('screen_exit', { screen: previous })
      logEvent('screen_enter', { screen: state.screen, topic: parseLessonScreen(state.screen)?.topic })
      void flushEvents()
      if (state.screen !== 'done') {
        try {
          void saveProgress(uid, state).catch(error => console.error('Failed to save progress', error))
        } catch (error) {
          console.error('Failed to save progress', error)
        }
      }
    } else if (!previous) {
      logEvent('screen_enter', { screen: state.screen, topic: parseLessonScreen(state.screen)?.topic })
    }
  }, [state, uid, persist, active])

  useEffect(() => {
    if (!persist || !active) return
    if (state.rereads.length > rereadCount.current) {
      const latest = state.rereads[state.rereads.length - 1]
      logEvent('reread', { screen: state.screen, topic: latest.topic })
    }
    rereadCount.current = state.rereads.length
  }, [state.rereads, state.screen, persist, active])

  useEffect(() => {
    if (!persist || !active) return
    if (state.quizRetakes.length > retakeCount.current) {
      const latest = state.quizRetakes[state.quizRetakes.length - 1]
      logEvent('quiz_retake', {
        screen: state.screen,
        topic: latest.topic,
        data: { attempt: latest.attempt, retakeCount: state.quizRetakes.filter(r => r.topic === latest.topic).length },
      })
    }
    retakeCount.current = state.quizRetakes.length
  }, [state.quizRetakes, state.screen, persist, active])

  useEffect(() => {
    if (!persist || !active) return

    const bump = () => {
      if (idle.current) {
        idle.current = false
        logEvent('idle_end', { screen: screenRef.current ?? state.screen })
      }
      if (idleTimer.current) clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(() => {
        idle.current = true
        logEvent('idle_start', { screen: screenRef.current ?? state.screen })
      }, IDLE_MS)
    }

    const onVisibility = () => {
      logEvent('visibility', { screen: screenRef.current ?? state.screen, data: { state: document.visibilityState } })
      if (document.visibilityState === 'hidden') void flushEvents()
    }

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    for (const name of events) window.addEventListener(name, bump, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    bump()

    return () => {
      for (const name of events) window.removeEventListener(name, bump)
      document.removeEventListener('visibilitychange', onVisibility)
      if (idleTimer.current) clearTimeout(idleTimer.current)
    }
  }, [persist, active, state.screen])
}
