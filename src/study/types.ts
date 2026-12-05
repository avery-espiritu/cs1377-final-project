export type Condition = 'control' | 'leaderboard' | 'quests' | 'timed'

export type AboutAnswer = 'Yes' | 'No' | 'Prefer not to say'

export const TOPIC_NUMBERS = [1, 2, 3] as const
export type TopicNumber = (typeof TOPIC_NUMBERS)[number]

export type LessonView = 'read' | 'quiz' | 'results'
export type LessonScreenId = `${LessonView}-${TopicNumber}`
/** Screens that only some conditions add to the flow. */
export type GameScreenId = 'goals'
export type ScreenId = 'welcome' | 'about' | 'pre' | 'guess' | LessonScreenId | 'post' | 'survey' | 'done' | GameScreenId

export type TestAnswer = {
  itemId: string
  choice: number
  correct: boolean
  /** Time from the question appearing to the answer being submitted. */
  ms: number
}

export type LessonAnswer = {
  topic: TopicNumber
  itemId: string
  /** null when skipped. */
  choice: number | null
  correct: boolean
  skipped: boolean
  ms: number
}

/** Plain serializable data only (no functions, Dates, or undefined) so it can be saved as-is. Times are epoch ms. */
export type StudyState = {
  condition: Condition
  screen: ScreenId
  startedAt: number
  consentAt: number | null
  about: { ttt: AboutAnswer | null; brown: AboutAnswer | null }
  pre: TestAnswer[]
  post: TestAnswer[]
  preScore: number
  postScore: number
  guessCount: number | null
  lessonAnswers: LessonAnswer[]
  rereads: { topic: TopicNumber; at: number }[]
  survey: { ratings: number[]; comment: string }
  completionCode: string
}
