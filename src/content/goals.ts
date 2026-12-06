export type GoalDifficulty = 'easy' | 'medium' | 'hard'

export type Goal = {
  /** Stored in saved data. Never change an existing id. */
  id: string
  name: string
  desc: string
  badge: string
  difficulty: GoalDifficulty
}

export const GOALS: Goal[] = [
  {
    id: 'finish',
    name: 'Finish the entire lesson',
    desc: 'Complete all three topic quizzes.',
    badge: 'Finisher',
    difficulty: 'easy',
  },
  {
    id: 'reread',
    name: 'Reread a section after taking the quiz',
    desc: 'Go back to a reading after finishing its quiz.',
    badge: 'Careful Reader',
    difficulty: 'easy',
  },
  {
    id: 'perfect_one',
    name: 'Get a perfect score on one of the topics',
    desc: 'Answer every question correctly on any one topic quiz.',
    badge: 'Sharpshooter',
    difficulty: 'medium',
  },
  {
    id: 'improve_retake',
    name: 'Retake a quiz and get a better score',
    desc: 'Retake a topic quiz and beat your previous score.',
    badge: 'Comeback',
    difficulty: 'medium',
  },
  {
    id: 'streak',
    name: 'Have a streak of 5 questions right',
    desc: 'Get 5 quiz questions right in a row.',
    badge: 'On a Roll',
    difficulty: 'hard',
  },
  {
    id: 'perfect_all',
    name: 'Get a perfect score on every quiz',
    desc: 'Answer every question correctly on all three topic quizzes.',
    badge: 'Emu Expert',
    difficulty: 'hard',
  },
]
