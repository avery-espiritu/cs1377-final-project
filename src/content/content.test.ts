import { describe, expect, it } from 'vitest'
import { QUIZ } from './lessonQuiz.ts'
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
