import { describe, expect, it } from 'vitest'
import {
  dwellMs,
  hiddenIntervals,
  idleIntervals,
  lessonSeconds,
  readTopicSeconds,
  screenVisits,
  totalMs,
  type ExportEvent,
} from './timing.ts'

describe('screenVisits', () => {
  it('pairs enter/exit', () => {
    const events: ExportEvent[] = [
      { t: 0, type: 'screen_enter', screen: 'read-1' },
      { t: 5000, type: 'screen_exit', screen: 'read-1' },
      { t: 5000, type: 'screen_enter', screen: 'quiz-1' },
      { t: 8000, type: 'screen_exit', screen: 'quiz-1' },
    ]
    expect(screenVisits(events)).toEqual([
      { screen: 'read-1', start: 0, end: 5000 },
      { screen: 'quiz-1', start: 5000, end: 8000 },
    ])
  })

  it('ends unclosed enter at the next event', () => {
    const events: ExportEvent[] = [
      { t: 100, type: 'screen_enter', screen: 'survey' },
      { t: 400, type: 'visibility', data: { state: 'hidden' } },
    ]
    expect(screenVisits(events)).toEqual([{ screen: 'survey', start: 100, end: 400 }])
  })
})

describe('hidden and idle', () => {
  it('builds hidden intervals and subtracts from read dwell', () => {
    const events: ExportEvent[] = [
      { t: 0, type: 'screen_enter', screen: 'read-1' },
      { t: 1000, type: 'visibility', data: { state: 'hidden' } },
      { t: 3000, type: 'visibility', data: { state: 'visible' } },
      { t: 5000, type: 'screen_exit', screen: 'read-1' },
    ]
    const visits = screenVisits(events)
    const hidden = hiddenIntervals(events)
    expect(totalMs(hidden)).toBe(2000)
    expect(readTopicSeconds(visits, 1, hidden)).toBe(3)
  })

  it('sums idle intervals', () => {
    const events: ExportEvent[] = [
      { t: 10, type: 'idle_start' },
      { t: 110, type: 'idle_end' },
      { t: 200, type: 'idle_start' },
      { t: 250, type: 'idle_end' },
    ]
    expect(totalMs(idleIntervals(events))).toBe(150)
  })
})

describe('lessonSeconds', () => {
  it('includes read/quiz/results and subtracts hidden', () => {
    const events: ExportEvent[] = [
      { t: 0, type: 'screen_enter', screen: 'read-1' },
      { t: 1000, type: 'screen_exit', screen: 'read-1' },
      { t: 1000, type: 'screen_enter', screen: 'quiz-1' },
      { t: 1500, type: 'visibility', data: { state: 'hidden' } },
      { t: 2000, type: 'visibility', data: { state: 'visible' } },
      { t: 3000, type: 'screen_exit', screen: 'quiz-1' },
      { t: 3000, type: 'screen_enter', screen: 'results-1' },
      { t: 4000, type: 'screen_exit', screen: 'results-1' },
      { t: 4000, type: 'screen_enter', screen: 'survey' },
      { t: 5000, type: 'screen_exit', screen: 'survey' },
    ]
    const visits = screenVisits(events)
    const hidden = hiddenIntervals(events)
    expect(lessonSeconds(visits, hidden)).toBe(3.5)
    expect(dwellMs(visits, ['survey'], hidden)).toBe(1000)
  })
})
