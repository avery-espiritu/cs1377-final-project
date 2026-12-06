import { describe, expect, it } from 'vitest'
import { QUIZ } from '../content/lessonQuiz.ts'
import { createInitialState } from '../study/reducer.ts'
import type { StudyState } from '../study/types.ts'
import { leaderboardOnAnswer, pointsFromState, rankOf } from './leaderboard.tsx'
import { bestStreak, earnedGoals, goalMet, questsOnAnswer, withHypotheticalAnswer } from './quests.tsx'
import { speedBonus, timedOnAnswer } from './timed.tsx'
import type { AnswerResult } from './types.ts'

const blank = (): StudyState => createInitialState({ now: 1, completionCode: 'TEST01', condition: 'control' })

const correct = (topic: 1 | 2 | 3, itemId: string, overrides: Partial<AnswerResult> = {}): AnswerResult => ({
  topic,
  itemId,
  correct: true,
  skipped: false,
  ms: 1000,
  ...overrides,
})

describe('leaderboard onAnswer', () => {
  it('awards 100 points per correct answer and starts last', () => {
    const state = blank()
    expect(rankOf(state).rank).toBe(8)
    expect(pointsFromState(state)).toBe(0)

    const first = leaderboardOnAnswer(correct(1, 't1-q1'), state)
    expect(first.game).toEqual({ points: 100, rank: 8 })
    expect(first.badge).toBe('+100 pts')
    expect(first.events).toBeUndefined()
  })

  it('logs rank_change and up-to badge when rank improves', () => {
    let state = blank()
    // Climb until the next correct answer would improve rank (past the 700-pt cluster).
    while (rankOf(state).pts < 700) {
      const n = state.lessonAnswers.length
      const topic = (n < QUIZ[0].length ? 1 : 2) as 1 | 2
      const itemId = topic === 1 ? QUIZ[0][n].id : QUIZ[1][n - QUIZ[0].length].id
      const result = correct(topic, itemId)
      const outcome = leaderboardOnAnswer(result, state)
      state = {
        ...state,
        lessonAnswers: [...state.lessonAnswers, { topic, attempt: 1, itemId, choice: 0, correct: true, skipped: false, ms: 1 }],
        game: outcome.game ?? state.game,
      }
    }
    const from = rankOf(state).rank
    const n = state.lessonAnswers.length
    const topic = (n < QUIZ[0].length ? 1 : 2) as 1 | 2
    const itemId = topic === 1 ? QUIZ[0][n].id : QUIZ[1][n - QUIZ[0].length].id
    const outcome = leaderboardOnAnswer(correct(topic, itemId), state)
    expect(outcome.game?.rank).toBeLessThan(from)
    expect(outcome.badge).toContain(`up to #${outcome.game?.rank}`)
    expect(outcome.events?.[0]).toMatchObject({ type: 'rank_change', data: { from, to: outcome.game?.rank } })
  })

  it('gives no badge or points for wrong or skipped answers', () => {
    const state = blank()
    expect(leaderboardOnAnswer({ topic: 1, itemId: 't1-q1', correct: false, skipped: false, ms: 1 }, state).badge).toBeUndefined()
    expect(leaderboardOnAnswer({ topic: 1, itemId: 't1-q1', correct: false, skipped: true, ms: 1 }, state).game).toEqual({ points: 0, rank: 8 })
  })

  it('does not count retake answers toward points', () => {
    const firstTry: StudyState = {
      ...blank(),
      lessonAnswers: QUIZ[0].map(q => ({ topic: 1 as const, attempt: 1, itemId: q.id, choice: 0, correct: true, skipped: false, ms: 1 })),
      quizRetakes: [{ topic: 1, attempt: 2, at: 1 }],
    }
    const pts = pointsFromState(firstTry)
    const outcome = leaderboardOnAnswer(correct(1, QUIZ[0][0].id), firstTry)
    expect(outcome.game?.points).toBe(pts)
    expect(outcome.badge).toMatch(/no points on retake/i)
  })
})

describe('quests earned', () => {
  it('earns streak after 5 correct in a row when chosen', () => {
    let state: StudyState = { ...blank(), condition: 'quests', game: { chosen: ['streak'], earned: [] } }
    const ids = [...QUIZ[0].map(q => q.id), ...QUIZ[1].slice(0, 1).map(q => q.id)]
    for (const itemId of ids.slice(0, 5)) {
      const topic = (QUIZ[0].some(q => q.id === itemId) ? 1 : 2) as 1 | 2
      const result = correct(topic, itemId)
      const outcome = questsOnAnswer(result, state)
      state = withHypotheticalAnswer(state, result)
      state = { ...state, game: outcome.game ?? state.game }
    }
    expect(bestStreak(state)).toBe(5)
    expect(goalMet('streak', state)).toBe(true)
    expect(earnedGoals(state, ['streak']).map(g => g.id)).toEqual(['streak'])
  })

  it('earns reread only after a post-quiz reread and only if chosen', () => {
    const state: StudyState = {
      ...blank(),
      condition: 'quests',
      game: { chosen: ['reread'], earned: [] },
      rereads: [{ topic: 1, at: 99 }],
      lessonAnswers: QUIZ[0].map(q => ({ topic: 1 as const, attempt: 1, itemId: q.id, choice: 0, correct: true, skipped: false, ms: 1 })),
    }
    expect(goalMet('reread', state)).toBe(true)
    expect(earnedGoals(state, ['reread'])[0]?.badge).toBe('Careful Reader')
    expect(earnedGoals(state, []).length).toBe(0)
  })

  it('earns perfect_one for a full correct topic and improve_retake when a retake beats the prior score', () => {
    const perfectTopic1: StudyState = {
      ...blank(),
      game: { chosen: ['perfect_one'], earned: [] },
      lessonAnswers: QUIZ[0].map(q => ({ topic: 1 as const, attempt: 1, itemId: q.id, choice: 0, correct: true, skipped: false, ms: 1 })),
    }
    expect(goalMet('perfect_one', perfectTopic1)).toBe(true)
    expect(goalMet('perfect_all', perfectTopic1)).toBe(false)

    const retake: StudyState = {
      ...blank(),
      game: { chosen: ['improve_retake'], earned: [] },
      lessonAnswers: [
        ...QUIZ[0].map((q, i) => ({ topic: 1 as const, attempt: 1, itemId: q.id, choice: 0, correct: i === 0, skipped: false, ms: 1 })),
        ...QUIZ[0].map(q => ({ topic: 1 as const, attempt: 2, itemId: q.id, choice: 0, correct: true, skipped: false, ms: 1 })),
      ],
    }
    expect(goalMet('improve_retake', retake)).toBe(true)
  })
})

describe('timed onAnswer', () => {
  it('adds 100 plus timeLeft * 5 on a correct answer', () => {
    const state = { ...blank(), condition: 'timed' as const, game: { score: 0, bestBonus: 0 } }
    const outcome = timedOnAnswer(correct(1, 't1-q1', { timeLeft: 12 }), state)
    expect(speedBonus(12)).toBe(60)
    expect(outcome.game).toEqual({ score: 160, bestBonus: 60 })
    expect(outcome.badge).toBe('+100 · speed bonus +60')
  })

  it('adds nothing when wrong or skipped, including at 0s', () => {
    const state = { ...blank(), game: { score: 50, bestBonus: 10 } }
    expect(timedOnAnswer({ topic: 1, itemId: 't1-q1', correct: false, skipped: false, ms: 1, timeLeft: 8 }, state).game?.score).toBe(50)
    expect(timedOnAnswer({ topic: 1, itemId: 't1-q1', correct: false, skipped: true, ms: 1, timeLeft: 0 }, state).badge).toBe('Time’s up · +0')
  })

  it('does not add score on a retake attempt', () => {
    const state: StudyState = {
      ...blank(),
      condition: 'timed',
      game: { score: 160, bestBonus: 60 },
      lessonAnswers: QUIZ[0].map(q => ({ topic: 1 as const, attempt: 1, itemId: q.id, choice: 0, correct: true, skipped: false, ms: 1 })),
      quizRetakes: [{ topic: 1, attempt: 2, at: 1 }],
    }
    const outcome = timedOnAnswer(correct(1, QUIZ[0][0].id, { timeLeft: 9 }), state)
    expect(outcome.game?.score).toBe(160)
    expect(outcome.badge).toMatch(/no score on retake/i)
  })
})
