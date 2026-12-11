export type SurveyItem = {
  /** Stored in saved data. Never change an existing id. */
  id: string
  text: string
  kind: 'scale' | 'open'
  required: boolean
}

/** Labels for scale answers, stored under each item id in this order (values 1-4 in the UI map to these strings). There is deliberately no neutral option. */
export const SCALE_LABELS = ['Strongly disagree', 'Disagree', 'Agree', 'Strongly agree'] as const

const scale = (id: string, text: string): SurveyItem => ({ id, text, kind: 'scale', required: true })
const open = (id: string, text: string): SurveyItem => ({ id, text, kind: 'open', required: false })

/** Shown to everyone, before the condition's own items. */
export const SHARED_SURVEY: SurveyItem[] = [
  scale('s-1', 'I felt like I was competing with others.'),
  scale('s-2', 'I felt pressured by time.'),
  scale('s-3', 'I was working toward goals I set (in my head or during the lesson).'),
  scale('s-4', 'I enjoyed this activity.'),
  scale('s-5', 'I put a lot of effort into this.'),
  scale('s-6', "The app's features helped me learn the material."),
]

export const CONTROL_SURVEY: SurveyItem[] = [
  scale('sc-1', 'I would have liked more motivating features.'),
  scale('sc-2', 'I stayed engaged without them.'),
  open('sc-open', 'Which features would have kept you more engaged with the lesson?'),
]

export const LEADERBOARD_SURVEY: SurveyItem[] = [
  scale('sl-1', 'Seeing my rank made me try harder.'),
  scale('sl-2', 'I worried about falling behind.'),
  open('sl-open', 'How did the leaderboard change how you studied?'),
]

export const QUESTS_SURVEY: SurveyItem[] = [
  scale('sq-1', 'Choosing goals helped me focus.'),
  scale('sq-2', 'Badges felt rewarding, not distracting.'),
  open('sq-open', 'How did the quests change how you studied?'),
]

export const TIMED_SURVEY: SurveyItem[] = [
  scale('st-1', 'The timer kept me focused.'),
  scale('st-2', 'I rushed answers because of it.'),
  open('st-open', 'How did the timer change how you studied?'),
]
