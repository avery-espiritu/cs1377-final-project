import { describe, expect, it } from 'vitest'
import { QUIZ } from './lessonQuiz.ts'
import { CONTROL_SURVEY, LEADERBOARD_SURVEY, QUESTS_SURVEY, SHARED_SURVEY, TIMED_SURVEY } from './survey.ts'
import { POST_ORDER, TEST } from './test.ts'
import { TOPICS } from './topics.ts'

const allQuestions = [...TEST, ...QUIZ.flat()]

describe('question content', () => {
  it.each(allQuestions.map(q => [q.id, q] as const))('%s has 3 or 4 options and an in-range answer', (_, q) => {
    expect(q.options.length).toBeGreaterThanOrEqual(3)
    expect(q.options.length).toBeLessThanOrEqual(4)
    expect(Number.isInteger(q.correct)).toBe(true)
    expect(q.correct).toBeGreaterThanOrEqual(0)
    expect(q.correct).toBeLessThan(q.options.length)
  })

  it('gives every question a unique id', () => {
    const ids = allQuestions.map(q => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has one quiz per topic', () => {
    expect(QUIZ).toHaveLength(TOPICS.length)
  })

  it('uses a POST_ORDER that is a permutation of 0-6', () => {
    expect(TEST).toHaveLength(7)
    expect([...POST_ORDER].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })
})

describe('survey content', () => {
  const conditionSets = [CONTROL_SURVEY, LEADERBOARD_SURVEY, QUESTS_SURVEY, TIMED_SURVEY]

  it('has 6 required shared scale items', () => {
    expect(SHARED_SURVEY.map(item => item.id)).toEqual(['s-1', 's-2', 's-3', 's-4', 's-5', 's-6'])
    expect(SHARED_SURVEY.every(item => item.kind === 'scale' && item.required)).toBe(true)
  })

  it.each(conditionSets.map(set => [set[0].id.slice(0, 2), set] as const))('%s set has two required scale items and one optional open question', (_, set) => {
    expect(set.map(item => [item.kind, item.required])).toEqual([
      ['scale', true],
      ['scale', true],
      ['open', false],
    ])
  })

  it('gives every survey item a unique id', () => {
    const ids = [...SHARED_SURVEY, ...conditionSets.flat()].map(item => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
