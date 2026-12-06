import { CONTROL_SURVEY, LEADERBOARD_SURVEY, QUESTS_SURVEY, SCALE_LABELS, TIMED_SURVEY } from '../content/survey.ts'
import type { Condition } from '../study/types.ts'

const LABEL_TO_SCORE: Record<string, number> = Object.fromEntries(SCALE_LABELS.map((label, index) => [label, index + 1]))

export const CONDITION_SURVEY = {
  control: CONTROL_SURVEY,
  leaderboard: LEADERBOARD_SURVEY,
  quests: QUESTS_SURVEY,
  timed: TIMED_SURVEY,
} as const

/** Maps a stored scale label to 1–4, or null if unknown/blank. */
export function scaleLabelToScore(label: string | undefined | null): number | null {
  if (label == null || label === '') return null
  return LABEL_TO_SCORE[label] ?? null
}

export function conditionSurveyIds(condition: Condition) {
  const items = CONDITION_SURVEY[condition]
  const scales = items.filter(item => item.kind === 'scale')
  const open = items.find(item => item.kind === 'open')
  return {
    cond1: scales[0]?.id,
    cond2: scales[1]?.id,
    condOpen: open?.id,
  }
}
