import { describe, expect, it } from 'vitest'
import { computeGain, flattenAnswers, flattenEvents, flattenParticipant, toCsv, toIso } from './flatten.ts'
import { scaleLabelToScore } from './surveyMap.ts'
import type { ExportEvent } from './timing.ts'

describe('scaleLabelToScore', () => {
  it('maps 1–4 labels and blanks', () => {
    expect(scaleLabelToScore('Strongly disagree')).toBe(1)
    expect(scaleLabelToScore('Disagree')).toBe(2)
    expect(scaleLabelToScore('Agree')).toBe(3)
    expect(scaleLabelToScore('Strongly agree')).toBe(4)
    expect(scaleLabelToScore('')).toBeNull()
    expect(scaleLabelToScore('maybe')).toBeNull()
  })
})

describe('computeGain', () => {
  it('blank when unfinished or missing scores', () => {
    expect(computeGain(2, 5, false)).toBe('')
    expect(computeGain(undefined, 5, true)).toBe('')
    expect(computeGain(2, 5, true)).toBe(3)
  })
})

describe('flattenParticipant', () => {
  it('builds a row with survey mapping, gain, and timing', () => {
    const events: ExportEvent[] = [
      { t: 0, type: 'screen_enter', screen: 'read-1' },
      { t: 2000, type: 'visibility', data: { state: 'hidden' } },
      { t: 3000, type: 'visibility', data: { state: 'visible' } },
      { t: 5000, type: 'screen_exit', screen: 'read-1' },
      { t: 5000, type: 'screen_enter', screen: 'goals' },
      { t: 7000, type: 'screen_exit', screen: 'goals' },
      { t: 8000, type: 'idle_start' },
      { t: 9000, type: 'idle_end' },
    ]

    const { row, warnings } = flattenParticipant(
      {
        uid: 'u1',
        condition: 'quests',
        slot: 3,
        appVersion: '1.0.0',
        consentAt: 1_700_000_000_000,
        startedAt: 1_700_000_000_000,
        finishedAt: 1_700_000_600_000,
        about: { brown: 'Yes', tft: 'No' },
        preScore: 4,
        postScore: 7,
        guessCount: 5,
        lessonAnswers: [
          { topic: 1, attempt: 1, itemId: 'q1', choice: 0, correct: true, skipped: false, ms: 100 },
          { topic: 1, attempt: 1, itemId: 'q2', choice: null, correct: false, skipped: true, ms: 50 },
        ],
        rereads: [{ topic: 1, at: 1 }],
        survey: {
          's-1': 'Agree',
          's-2': 'Disagree',
          'sq-1': 'Strongly agree',
          'sq-2': 'Agree',
          'sq-open': 'Helped me focus',
        },
        surveyMs: 12_000,
        game: { points: 40, chosen: ['a', 'b'], earned: ['a'] },
      },
      events,
    )

    expect(warnings).toEqual([])
    expect(row.uid).toBe('u1')
    expect(row.condition).toBe('quests')
    expect(row.finished).toBe(true)
    expect(row.gain).toBe(3)
    expect(row.lessonCorrect).toBe(1)
    expect(row.lessonSkipped).toBe(1)
    expect(row.lessonTotal).toBe(2)
    expect(row['s-1']).toBe(3)
    expect(row['s-2']).toBe(2)
    expect(row.cond_1).toBe(4)
    expect(row.cond_2).toBe(3)
    expect(row.cond_open).toBe('Helped me focus')
    expect(row.readSeconds_t1).toBe(4)
    expect(row.goalsScreenSeconds).toBe(2)
    expect(row.idleSeconds).toBe(1)
    expect(row.hiddenSeconds).toBe(1)
    expect(row.surveySeconds).toBe(12)
    expect(row.game_chosen).toBe('a;b')
    expect(row.game_earned).toBe('a')
    expect(String(row.startedAt)).toContain('T')
    expect(toIso(1_700_000_000_000)).toBe(new Date(1_700_000_000_000).toISOString())
  })

  it('leaves gain blank when unfinished', () => {
    const { row } = flattenParticipant(
      {
        uid: 'u2',
        condition: 'control',
        preScore: 1,
        postScore: 9,
      },
      [],
    )
    expect(row.gain).toBe('')
    expect(row.finished).toBe(false)
    expect(row.goalsScreenSeconds).toBe('')
  })
})

describe('flattenAnswers and flattenEvents', () => {
  it('emits one row per answer and event', () => {
    const answers = flattenAnswers({
      uid: 'u1',
      condition: 'timed',
      pre: [{ itemId: 'p1', choice: 1, correct: true, ms: 10 }],
      lessonAnswers: [{ topic: 2, attempt: 1, itemId: 'l1', choice: 0, correct: false, skipped: false, ms: 20, timeLeft: 4 }],
      post: [{ itemId: 'o1', choice: 2, correct: false, ms: 30 }],
    })
    expect(answers).toHaveLength(3)
    expect(answers[1]).toMatchObject({ phase: 'lesson', topic: 2, timeLeft: 4, position: 0 })

    const events = flattenEvents(
      { uid: 'u1', condition: 'timed' },
      [{ t: 5, type: 'screen_enter', screen: 'pre', at: 1_700_000_000_000, data: { x: 1 } }],
    )
    expect(events[0]).toMatchObject({ uid: 'u1', type: 'screen_enter', screen: 'pre', data: '{"x":1}' })
  })
})

describe('toCsv', () => {
  it('escapes commas and quotes', () => {
    const csv = toCsv([
      { a: 'hello, world', b: 'say "hi"' },
      { a: 'plain', b: 2 },
    ])
    expect(csv).toBe('a,b\n"hello, world","say ""hi"""\nplain,2\n')
  })
})
