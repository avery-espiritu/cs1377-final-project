import { describe, expect, it } from 'vitest'
import { QUIZ } from '../content/lessonQuiz.ts'
import { POST_ORDER, TEST } from '../content/test.ts'
import { generateCompletionCode } from './completionCode.ts'
import { buildFlow } from './flow.ts'
import { canRetakeQuiz, completedAttemptCount, isTopicUnlocked, topicAnswers } from './progress.ts'
import { createInitialState, studyReducer } from './reducer.ts'
import type { StudyAction } from './reducer.ts'
import type { StudyState, TopicNumber } from './types.ts'

const start = () => createInitialState({ now: 1000, completionCode: 'ABC123' })
const run = (state: StudyState, ...actions: StudyAction[]) => actions.reduce(studyReducer, state)

const answerTopic = (state: StudyState, topic: TopicNumber, choose: (correct: number, i: number) => number | null = c => c) =>
  run(state, ...QUIZ[topic - 1].map((q, i): StudyAction => ({ type: 'answerLesson', topic, itemId: q.id, choice: choose(q.correct, i), ms: 100 })))

describe('test scoring', () => {
  it('scores the pre-quiz from the recorded answers', () => {
    const state = run(start(), ...TEST.map((item, i): StudyAction => ({ type: 'answerTest', phase: 'pre', itemId: item.id, choice: i < 3 ? item.correct : (item.correct + 1) % item.options.length, ms: 50 })))
    expect(state.pre).toHaveLength(7)
    expect(state.preScore).toBe(3)
    expect(state.pre[0]).toEqual({ itemId: 'test-1', choice: TEST[0].correct, correct: true, ms: 50 })
  })

  it('expects final-quiz items in POST_ORDER and scores them', () => {
    const outOfOrder = run(start(), { type: 'answerTest', phase: 'post', itemId: 'test-1', choice: 0, ms: 50 })
    expect(outOfOrder.post).toHaveLength(0)

    const state = run(start(), ...POST_ORDER.map((index): StudyAction => ({ type: 'answerTest', phase: 'post', itemId: TEST[index].id, choice: TEST[index].correct, ms: 50 })))
    expect(state.post.map(a => a.itemId)).toEqual(POST_ORDER.map(index => TEST[index].id))
    expect(state.postScore).toBe(7)
    expect(state.preScore).toBe(0)
  })

  it('ignores a repeated answer to the same item', () => {
    const answer: StudyAction = { type: 'answerTest', phase: 'pre', itemId: 'test-1', choice: 2, ms: 50 }
    expect(run(start(), answer, answer).pre).toHaveLength(1)
  })
})

describe('lesson quiz skips', () => {
  it('records a skip as skipped and not correct', () => {
    const state = run(start(), { type: 'answerLesson', topic: 1, itemId: 't1-q1', choice: null, ms: 900 })
    expect(state.lessonAnswers).toEqual([{ topic: 1, attempt: 1, itemId: 't1-q1', choice: null, correct: false, skipped: true, ms: 900 }])
  })

  it('records a wrong answer as not skipped', () => {
    const state = run(start(), { type: 'answerLesson', topic: 1, itemId: 't1-q1', choice: 0, ms: 900 })
    expect(state.lessonAnswers[0]).toMatchObject({ attempt: 1, correct: false, skipped: false, choice: 0 })
  })
})

describe('quiz retakes', () => {
  it('allows up to 3 attempts and keeps every attempt’s answers', () => {
    let state = answerTopic(start(), 1, () => 0)
    expect(completedAttemptCount(state, 1)).toBe(1)
    expect(canRetakeQuiz(state, 1)).toBe(true)

    state = run(state, { type: 'retakeQuiz', topic: 1, at: 200 })
    expect(state.screen).toBe('quiz-1')
    expect(state.quizRetakes).toEqual([{ topic: 1, attempt: 2, at: 200 }])

    state = answerTopic(state, 1)
    expect(completedAttemptCount(state, 1)).toBe(2)
    expect(topicAnswers(state, 1).every(a => a.attempt === 2)).toBe(true)
    expect(state.lessonAnswers.filter(a => a.topic === 1)).toHaveLength(QUIZ[0].length * 2)

    state = run(state, { type: 'retakeQuiz', topic: 1, at: 300 })
    state = answerTopic(state, 1, () => 0)
    expect(completedAttemptCount(state, 1)).toBe(3)
    expect(canRetakeQuiz(state, 1)).toBe(false)
    expect(run(state, { type: 'retakeQuiz', topic: 1, at: 400 }).quizRetakes).toHaveLength(2)
  })

  it('keeps topic 2 unlocked after a retake of topic 1', () => {
    let state = answerTopic(start(), 1)
    state = run(state, { type: 'retakeQuiz', topic: 1, at: 10 })
    expect(isTopicUnlocked(state, 2)).toBe(true)
    expect(run(state, { type: 'goTo', screen: 'quiz-1', at: 11 }).screen).toBe('quiz-1')
  })
})

describe('topic unlocking', () => {
  it('keeps topic 2 locked until every topic 1 question is answered', () => {
    let state = start()
    expect(run(state, { type: 'goTo', screen: 'read-2', at: 5 }).screen).toBe('welcome')
    expect(run(state, { type: 'answerLesson', topic: 2, itemId: 't2-q1', choice: 0, ms: 1 }).lessonAnswers).toHaveLength(0)

    state = answerTopic(state, 1, (c, i) => (i === 0 ? null : c))
    expect(isTopicUnlocked(state, 2)).toBe(true)
    expect(isTopicUnlocked(state, 3)).toBe(false)
    expect(run(state, { type: 'goTo', screen: 'read-2', at: 5 }).screen).toBe('read-2')
  })

  it('sends a finished quiz to its results and blocks results before the quiz is done', () => {
    expect(run(start(), { type: 'goTo', screen: 'results-1', at: 5 }).screen).toBe('welcome')
    const state = answerTopic(start(), 1)
    expect(run(state, { type: 'goTo', screen: 'quiz-1', at: 5 }).screen).toBe('results-1')
  })
})

describe('rereads', () => {
  it('records a reread only when the topic quiz is already finished', () => {
    let state = run(start(), { type: 'goTo', screen: 'read-1', at: 10 }, { type: 'goTo', screen: 'quiz-1', at: 20 })
    state = run(state, { type: 'goTo', screen: 'read-1', at: 30 })
    expect(state.rereads).toEqual([])

    state = answerTopic(state, 1)
    state = run(state, { type: 'goTo', screen: 'results-1', at: 40 }, { type: 'goTo', screen: 'read-1', at: 50 })
    expect(state.rereads).toEqual([{ topic: 1, at: 50 }])

    state = run(state, { type: 'goTo', screen: 'read-1', at: 60 })
    expect(state.rereads).toHaveLength(1)
  })
})

describe('exit survey', () => {
  const scaleAnswers = { 's-1': 1, 's-2': 2, 's-3': 3, 's-4': 4, 's-5': 3, 's-6': 2, 'sc-1': 1, 'sc-2': 4 }
  const stored = {
    's-1': 'Strongly disagree',
    's-2': 'Disagree',
    's-3': 'Agree',
    's-4': 'Strongly agree',
    's-5': 'Agree',
    's-6': 'Disagree',
    'sc-1': 'Strongly disagree',
    'sc-2': 'Strongly agree',
  }

  it('stores scale answers as labels and the time on the screen', () => {
    const state = run(start(), { type: 'survey', answers: { ...scaleAnswers, 'sc-open': '  More quizzes  ' }, ms: 42000 })
    expect(state.survey).toEqual({ ...stored, 'sc-open': 'More quizzes' })
    expect(state.surveyMs).toBe(42000)
  })

  it('leaves a blank open answer out of the record', () => {
    expect(run(start(), { type: 'survey', answers: { ...scaleAnswers, 'sc-open': '   ' }, ms: 1 }).survey).toEqual(stored)
  })

  it('rejects the survey if a required scale item is missing or out of range', () => {
    const { 'sc-2': _, ...missing } = scaleAnswers
    expect(run(start(), { type: 'survey', answers: missing, ms: 1 }).surveyMs).toBeNull()
    expect(run(start(), { type: 'survey', answers: { ...scaleAnswers, 's-1': 5 }, ms: 1 }).surveyMs).toBeNull()
  })

  it("ignores items that belong to other conditions", () => {
    expect(run(start(), { type: 'survey', answers: { ...scaleAnswers, 'sl-1': 4 }, ms: 1 }).survey).not.toHaveProperty('sl-1')
  })
})

describe('flow and completion code', () => {
  it('orders the control flow with per-topic lesson screens', () => {
    expect(buildFlow('control')).toEqual(['welcome', 'about', 'pre', 'guess', 'read-1', 'quiz-1', 'results-1', 'read-2', 'quiz-2', 'results-2', 'read-3', 'quiz-3', 'results-3', 'post', 'survey', 'done'])
  })

  it('inserts the quests goals screen right after guess count', () => {
    expect(buildFlow('quests').slice(0, 6)).toEqual(['welcome', 'about', 'pre', 'guess', 'goals', 'read-1'])
  })

  it('inserts leaderboard and timed brief screens right after guess count', () => {
    expect(buildFlow('leaderboard').slice(0, 6)).toEqual(['welcome', 'about', 'pre', 'guess', 'brief-leaderboard', 'read-1'])
    expect(buildFlow('timed').slice(0, 6)).toEqual(['welcome', 'about', 'pre', 'guess', 'brief-timed', 'read-1'])
    expect(buildFlow('control').slice(0, 5)).toEqual(['welcome', 'about', 'pre', 'guess', 'read-1'])
  })

  it('generates 6 uppercase letters or digits', () => {
    for (let i = 0; i < 50; i++) expect(generateCompletionCode()).toMatch(/^[A-Z0-9]{6}$/)
  })
})
