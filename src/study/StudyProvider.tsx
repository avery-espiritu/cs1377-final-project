import { createContext, useContext, useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { generateCompletionCode } from './completionCode.ts'
import { buildFlow, nextScreen } from './flow.ts'
import { createInitialState, studyReducer } from './reducer.ts'
import type { AboutAnswer, ScreenId, StudyState, TopicNumber } from './types.ts'

type StudyApi = {
  state: StudyState
  goTo: (screen: ScreenId) => void
  /** Moves to the screen after the current one in this condition's flow. */
  next: () => void
  consent: () => void
  submitAbout: (about: { ttt: AboutAnswer; brown: AboutAnswer }) => void
  answerTest: (phase: 'pre' | 'post', answer: { itemId: string; choice: number; ms: number }) => void
  setGuessCount: (count: number) => void
  /** Pass `choice: null` for "I don't know, skip". */
  answerLesson: (answer: { topic: TopicNumber; itemId: string; choice: number | null; ms: number }) => void
  submitSurvey: (survey: { ratings: number[]; comment: string }) => void
  /** Replaces the whole state, e.g. when resuming a saved session. */
  restore: (state: StudyState) => void
}

const StudyContext = createContext<StudyApi | null>(null)

export function StudyProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(studyReducer, undefined, () => createInitialState({ now: Date.now(), completionCode: generateCompletionCode() }))

  const api = useMemo<StudyApi>(() => {
    const goTo = (screen: ScreenId) => dispatch({ type: 'goTo', screen, at: Date.now() })
    return {
      state,
      goTo,
      next: () => {
        const screen = nextScreen(buildFlow(state.condition), state.screen)
        if (screen) goTo(screen)
      },
      consent: () => dispatch({ type: 'consent', at: Date.now() }),
      submitAbout: about => dispatch({ type: 'about', about }),
      answerTest: (phase, answer) => dispatch({ type: 'answerTest', phase, ...answer }),
      setGuessCount: count => dispatch({ type: 'guessCount', count }),
      answerLesson: answer => dispatch({ type: 'answerLesson', ...answer }),
      submitSurvey: survey => dispatch({ type: 'survey', ...survey }),
      restore: restored => dispatch({ type: 'restore', state: restored }),
    }
  }, [state])

  return <StudyContext.Provider value={api}>{children}</StudyContext.Provider>
}

export function useStudy() {
  const api = useContext(StudyContext)
  if (!api) throw new Error('useStudy must be used inside StudyProvider')
  return api
}
