export type Question = {
  /** Stored with every saved answer. Never change an existing id. */
  id: string
  question: string
  options: string[]
  /** Zero-based index into `options`. */
  correct: number
}

export type LessonQuestion = Question & {
  explanation: string
}
