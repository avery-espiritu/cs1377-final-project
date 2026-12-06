import type { ComponentType } from 'react'
import type { SurveyItem } from '../content/survey.ts'
import type { GameScreenId, ScreenId, StudyState, TopicNumber } from '../study/types.ts'

export type AnswerResult = {
  topic: TopicNumber
  itemId: string
  correct: boolean
  skipped: boolean
  ms: number
}

export type GameLayer = {
  /** Shown in the header on lesson screens only. */
  HeaderChip: ComponentType
  /** Shown under the lesson outline. */
  Sidebar: ComponentType
  /** Called with the state from before the answer is recorded. Returns text for the feedback badge, if any. */
  onAnswer: (result: AnswerResult, before: StudyState) => string | undefined
  /** Per-question countdown for topic quizzes. */
  questionTimer?: { seconds: number }
  /** Screens this condition adds to the flow, each inserted right after `after`. */
  extraScreens: { id: GameScreenId; after: ScreenId; Component: ComponentType }[]
  /** Extra line on a topic's results screen. */
  TopicSummary?: ComponentType<{ topic: TopicNumber }>
  /** Debrief paragraph on the final screen. */
  debrief?: string
  /** This condition's exit-survey items, shown after the shared ones. */
  surveyItems: SurveyItem[]
}
