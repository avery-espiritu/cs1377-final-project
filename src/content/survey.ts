export type SurveyItem = {
  /** Stored in saved data. Never change an existing id. */
  id: string
  text: string
}

/** Rated 1 (strongly disagree) to 5 (strongly agree). */
export const SURVEY: SurveyItem[] = [
  { id: 'survey-1', text: 'I enjoyed the lesson.' },
  { id: 'survey-2', text: 'I felt motivated while learning.' },
  { id: 'survey-3', text: 'I tried hard to learn the material.' },
  { id: 'survey-4', text: 'I felt under pressure during the lesson.' },
  { id: 'survey-5', text: 'I felt in control of how I learned.' },
  { id: 'survey-6', text: 'I already knew about this topic before today.' },
]
