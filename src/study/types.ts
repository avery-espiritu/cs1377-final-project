export type Condition = 'control' | 'leaderboard' | 'quests' | 'timed'

export type AboutAnswer = 'Yes' | 'No' | 'Prefer not to say'

export const TOPIC_NUMBERS = [1, 2, 3] as const
export type TopicNumber = (typeof TOPIC_NUMBERS)[number]

export type LessonView = 'read' | 'quiz' | 'results'
export type LessonScreenId = `${LessonView}-${TopicNumber}`
/** Screens that only some conditions add to the flow. */
export type GameScreenId = 'goals' | 'brief-leaderboard' | 'brief-timed'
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
  /** 1-based attempt number; each topic allows up to MAX_QUIZ_ATTEMPTS. */
  attempt: number
  itemId: string
  /** null when skipped. */
  choice: number | null
  correct: boolean
  skipped: boolean
  ms: number
  /** Seconds left on the timed-condition countdown when answered; omitted otherwise. */
  timeLeft?: number
}

/** Recorded when the participant starts attempt 2+. */
export type QuizRetake = {
  topic: TopicNumber
  /** Attempt number being started (2 or 3). */
  attempt: number
  at: number
}

/** Total quiz runs allowed per topic (initial attempt + retakes). */
export const MAX_QUIZ_ATTEMPTS = 3

/** Plain serializable data only (no functions, Dates, or undefined) so it can be saved as-is. Times are epoch ms. */
export type StudyState = {
  condition: Condition
  screen: ScreenId
  startedAt: number
  consentAt: number | null
  about: {
    tft: AboutAnswer | null
    brown: AboutAnswer | null
    /** Empty when skipped or not given. Used to match Tools for Thought students for extra credit. */
    firstName: string
    lastName: string
  }
  pre: TestAnswer[]
  post: TestAnswer[]
  preScore: number
  postScore: number
  guessCount: number | null
  lessonAnswers: LessonAnswer[]
  quizRetakes: QuizRetake[]
  rereads: { topic: TopicNumber; at: number }[]
  /** Keyed by survey item id: scale labels (e.g. "Agree") or trimmed open-text (left out when blank). */
  survey: Record<string, string>
  /** Time spent on the survey screen; null until it is submitted. */
  surveyMs: number | null
  /** Condition-specific serializable state (points, goals, score, …). */
  game: Record<string, unknown>
  completionCode: string
}
