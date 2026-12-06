import type { ComponentType } from 'react'
import type { SurveyItem } from '../content/survey.ts'
import type { GameScreenId, ScreenId, StudyState, TopicNumber } from '../study/types.ts'

export type AnswerResult = {
  topic: TopicNumber
  itemId: string
  correct: boolean
  skipped: boolean
  ms: number
  /** Present in the timed condition: whole seconds left when Check/Skip was pressed. */
  timeLeft?: number
}

export type GameEvent = {
  type: string
  topic?: TopicNumber
  itemId?: string
  data?: Record<string, unknown>
}

/** Returned by onAnswer so QuizPage can apply game patches and log without knowing the condition. */
export type AnswerOutcome = {
  badge?: string
  /** Full replacement for StudyState.game (not a shallow merge). */
  game?: Record<string, unknown>
  events?: GameEvent[]
}

export type GameLayer = {
  /** Shown in the header on lesson screens only. */
  HeaderChip: ComponentType
  /** Shown under the lesson outline. */
  Sidebar: ComponentType
  /** Called with the state from before the answer is recorded. */
  onAnswer: (result: AnswerResult, before: StudyState) => AnswerOutcome | undefined
  /** Per-question countdown for topic quizzes. */
  questionTimer?: { seconds: number }
  /** Sticky countdown shown on the reading screen for this topic (timed condition). */
  ReadingTimer?: ComponentType<{ topic: TopicNumber }>
  /** Screens this condition adds to the flow, each inserted right after `after`. */
  extraScreens: { id: GameScreenId; after: ScreenId; Component: ComponentType }[]
  /** Extra line on a topic's results screen. */
  TopicSummary?: ComponentType<{ topic: TopicNumber }>
  /** Debrief paragraph on the final screen. */
  debrief?: string
  /** Class for the feedback badge chip (condition colour tokens). */
  badgeClassName?: string
  /** Shown on quiz/results during retakes when this condition does not award points or score. */
  retakeNote?: string
  /** This condition's exit-survey items, shown after the shared ones. */
  surveyItems: SurveyItem[]
}
