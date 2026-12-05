export type Goal = {
  /** Stored in saved data. Never change an existing id. */
  id: string
  name: string
  desc: string
  badge: string
}

export const GOALS: Goal[] = [
  { id: 'causes', name: 'Explain all 3 causes', desc: 'Get every question on why the war started right.', badge: 'Cause Finder' },
  { id: 'tactics', name: 'Know the tactics', desc: 'Get every question on the campaign right.', badge: 'Field Tactician' },
  { id: 'streak', name: 'On a roll', desc: 'Get 4 quiz questions right in a row.', badge: 'Steady Hand' },
  { id: 'finish', name: 'See it through', desc: 'Finish all three topics.', badge: 'Historian' },
  { id: 'reread', name: 'Second look', desc: 'Go back and review a reading after its quiz.', badge: 'Careful Reader' },
]
