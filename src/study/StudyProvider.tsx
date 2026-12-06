import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { auth, ready } from '../firebase.ts'
import { AssignError, assignParticipant } from './assign.ts'
import { generateCompletionCode } from './completionCode.ts'
import { buildFlow, nextScreen } from './flow.ts'
import { flushEvents, logEvent, startLogging, stopLogging } from './log.ts'
import { getDoc } from 'firebase/firestore'
import { participantRef, saveFinished } from './persist.ts'
import { currentAttempt } from './progress.ts'
import { createInitialState, studyReducer } from './reducer.ts'
import { stateFromDoc } from './resume.ts'
import { useSessionEffects } from './useSessionEffects.ts'
import type { AboutAnswer, Condition, ScreenId, StudyState, TopicNumber } from './types.ts'

export type FinalSaveStatus = 'idle' | 'saving' | 'saved' | 'retrying'

type StudyApi = {
  state: StudyState
  /** First 8 characters of the anonymous uid, uppercased; null until auth is ready. */
  participantId: string | null
  /** False until resume-or-welcome bootstrap finishes. */
  ready: boolean
  /** False while a dig jump is in effect, so nothing is written to Firestore. */
  persist: boolean
  startError: string | null
  starting: boolean
  finalSave: FinalSaveStatus
  goTo: (screen: ScreenId) => void
  next: () => void
  /** Consent + assign condition + create the participant doc, then advance to About. */
  startStudy: (forceCondition?: Condition) => Promise<void>
  submitAbout: (about: { tft: AboutAnswer; brown: AboutAnswer; firstName: string; lastName: string }) => void
  answerTest: (phase: 'pre' | 'post', answer: { itemId: string; choice: number; ms: number }) => void
  setGuessCount: (count: number) => void
  answerLesson: (answer: { topic: TopicNumber; itemId: string; choice: number | null; ms: number; timeLeft?: number }) => void
  retakeQuiz: (topic: TopicNumber) => void
  /** Replace condition-specific game state (points, goals, score, …). */
  setGame: (game: Record<string, unknown>) => void
  submitSurvey: (survey: { answers: Record<string, number | string>; ms: number }) => Promise<void>
  restore: (state: StudyState) => void
  /** Dig jumps call this so restores never touch Firestore. */
  disablePersist: () => void
}

const StudyContext = createContext<StudyApi | null>(null)

const FINAL_SAVE_HINT_MS = 10_000

async function saveFinishedWithRetry(uid: string, state: StudyState, onRetry: () => void) {
  const started = Date.now()
  let delay = 1000
  for (;;) {
    try {
      await saveFinished(uid, state)
      return
    } catch (error) {
      console.error('Failed to save finished participant', error)
      if (Date.now() - started >= FINAL_SAVE_HINT_MS) onRetry()
      await new Promise(resolve => setTimeout(resolve, delay))
      delay = Math.min(delay * 2, 8000)
    }
  }
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(studyReducer, undefined, () => createInitialState({ now: Date.now(), completionCode: generateCompletionCode() }))
  const [uid, setUid] = useState<string | null>(null)
  const [participantId, setParticipantId] = useState<string | null>(null)
  const [bootstrapped, setBootstrapped] = useState(false)
  const [persist, setPersist] = useState(true)
  const [sessionActive, setSessionActive] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [finalSave, setFinalSave] = useState<FinalSaveStatus>('idle')
  const stateRef = useRef(state)
  stateRef.current = state

  useSessionEffects(state, uid, persist, sessionActive)

  useEffect(() => {
    let cancelled = false
    ready
      .then(async credential => {
        const nextUid = credential.user.uid
        if (cancelled) return
        setUid(nextUid)
        setParticipantId(nextUid.slice(0, 8).toUpperCase())
        const snap = await getDoc(participantRef(nextUid))
        if (cancelled) return
        if (snap.exists()) {
          const { state: restored, finished } = stateFromDoc(snap.data())
          dispatch({ type: 'restore', state: restored })
          startLogging(nextUid, restored.startedAt)
          setSessionActive(true)
          if (finished) setFinalSave('saved')
        }
        setBootstrapped(true)
      })
      .catch(error => {
        console.error(error)
        if (!cancelled) {
          setStartError("Couldn't start, please refresh")
          setBootstrapped(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const goTo = useCallback((screen: ScreenId) => dispatch({ type: 'goTo', screen, at: Date.now() }), [])

  const startStudy = useCallback(async (forceCondition?: Condition) => {
    if (starting) return
    setStarting(true)
    setStartError(null)
    const at = Date.now()
    dispatch({ type: 'consent', at })
    const consented: StudyState = { ...stateRef.current, consentAt: stateRef.current.consentAt ?? at, screen: 'about' }
    try {
      await ready
      const assigned = await assignParticipant(consented, forceCondition)
      dispatch({ type: 'assign', condition: assigned.condition, at })
      const nextUid = auth.currentUser?.uid
      if (!nextUid) throw new AssignError()
      setUid(nextUid)
      setParticipantId(nextUid.slice(0, 8).toUpperCase())
      goTo('about')
      startLogging(nextUid, consented.startedAt)
      setPersist(true)
      setSessionActive(true)
    } catch (error) {
      const message = error instanceof AssignError ? error.message : "Couldn't start, please refresh"
      setStartError(message)
    } finally {
      setStarting(false)
    }
  }, [goTo, starting])

  const submitSurvey = useCallback(
    async (survey: { answers: Record<string, number | string>; ms: number }) => {
      const action = { type: 'survey' as const, ...survey }
      const nextState = studyReducer(stateRef.current, action)
      dispatch(action)
      if (nextState.surveyMs == null) return
      logEvent('survey_submit', { screen: 'survey', data: { itemCount: Object.keys(nextState.survey).length } })
      goTo('done')
      if (!persist || !uid) {
        setFinalSave('saved')
        return
      }
      setFinalSave('saving')
      const hint = window.setTimeout(() => setFinalSave('retrying'), FINAL_SAVE_HINT_MS)
      try {
        await saveFinishedWithRetry(uid, { ...nextState, screen: 'done' }, () => setFinalSave('retrying'))
        setFinalSave('saved')
        await flushEvents()
      } finally {
        window.clearTimeout(hint)
      }
    },
    [goTo, persist, uid],
  )

  const api = useMemo<StudyApi>(
    () => ({
      state,
      participantId,
      ready: bootstrapped,
      persist,
      startError,
      starting,
      finalSave,
      goTo,
      next: () => {
        const screen = nextScreen(buildFlow(state.condition), state.screen)
        if (screen) goTo(screen)
      },
      startStudy,
      submitAbout: about => dispatch({ type: 'about', about }),
      answerTest: (phase, answer) => {
        dispatch({ type: 'answerTest', phase, ...answer })
        logEvent('answer', { screen: phase === 'pre' ? 'pre' : 'post', itemId: answer.itemId, data: { choice: answer.choice, ms: answer.ms, phase } })
      },
      setGuessCount: count => dispatch({ type: 'guessCount', count }),
      answerLesson: answer => {
        const attempt = currentAttempt(state, answer.topic)
        dispatch({ type: 'answerLesson', ...answer })
        logEvent(answer.choice === null ? 'skip' : 'answer', {
          screen: state.screen,
          topic: answer.topic,
          itemId: answer.itemId,
          data: { choice: answer.choice, ms: answer.ms, attempt, timeLeft: answer.timeLeft },
        })
      },
      retakeQuiz: topic => {
        dispatch({ type: 'retakeQuiz', topic, at: Date.now() })
      },
      setGame: game => dispatch({ type: 'setGame', game }),
      submitSurvey,
      restore: restored => dispatch({ type: 'restore', state: restored }),
      disablePersist: () => {
        setPersist(false)
        setSessionActive(false)
        stopLogging()
      },
    }),
    [state, participantId, bootstrapped, persist, startError, starting, finalSave, goTo, startStudy, submitSurvey],
  )

  return <StudyContext.Provider value={api}>{children}</StudyContext.Provider>
}

export function useStudy() {
  const api = useContext(StudyContext)
  if (!api) throw new Error('useStudy must be used inside StudyProvider')
  return api
}
