import { SURVEY } from '../content/survey.ts'
import { POST_ORDER, TEST } from '../content/test.ts'
import { isTopicComplete, isTopicUnlocked, lessonScreen, nextLessonQuestion, parseLessonScreen } from './progress.ts'
import type { AboutAnswer, Condition, ScreenId, StudyState, TopicNumber } from './types.ts'

export type StudyAction =
  | { type: 'goTo'; screen: ScreenId; at: number }
  | { type: 'consent'; at: number }
  | { type: 'about'; about: { ttt: AboutAnswer; brown: AboutAnswer } }
  | { type: 'answerTest'; phase: 'pre' | 'post'; itemId: string; choice: number; ms: number }
  | { type: 'guessCount'; count: number }
  | { type: 'answerLesson'; topic: TopicNumber; itemId: string; choice: number | null; ms: number }
  | { type: 'survey'; ratings: number[]; comment: string }
  | { type: 'restore'; state: StudyState }

export function createInitialState({ now, completionCode, condition = 'control' }: { now: number; completionCode: string; condition?: Condition }): StudyState {
  return {
    condition,
    screen: 'welcome',
    startedAt: now,
    consentAt: null,
    about: { ttt: null, brown: null },
    pre: [],
    post: [],
    preScore: 0,
    postScore: 0,
    guessCount: null,
    lessonAnswers: [],
    rereads: [],
    survey: { ratings: [], comment: '' },
    completionCode,
  }
}

/** The test item that should be answered next in this phase, or undefined once all 7 are done. */
export function nextTestItem(state: StudyState, phase: 'pre' | 'post') {
  const count = state[phase].length
  return TEST[phase === 'pre' ? count : POST_ORDER[count]]
}

export function studyReducer(state: StudyState, action: StudyAction): StudyState {
  switch (action.type) {
    case 'goTo': {
      const lesson = parseLessonScreen(action.screen)
      if (!lesson) return { ...state, screen: action.screen }
      if (!isTopicUnlocked(state, lesson.topic)) return state
      const complete = isTopicComplete(state, lesson.topic)
      if (lesson.view === 'results' && !complete) return state
      const screen = lesson.view === 'quiz' && complete ? lessonScreen('results', lesson.topic) : action.screen
      const reread = lesson.view === 'read' && complete && state.screen !== screen
      return { ...state, screen, rereads: reread ? [...state.rereads, { topic: lesson.topic, at: action.at }] : state.rereads }
    }
    case 'consent':
      return { ...state, consentAt: state.consentAt ?? action.at }
    case 'about':
      return { ...state, about: action.about }
    case 'answerTest': {
      const item = nextTestItem(state, action.phase)
      if (!item || item.id !== action.itemId || !validChoice(action.choice, item.options.length)) return state
      const answers = [...state[action.phase], { itemId: item.id, choice: action.choice, correct: action.choice === item.correct, ms: action.ms }]
      const score = answers.filter(answer => answer.correct).length
      return action.phase === 'pre' ? { ...state, pre: answers, preScore: score } : { ...state, post: answers, postScore: score }
    }
    case 'guessCount':
      return validChoice(action.count, TEST.length + 1) ? { ...state, guessCount: action.count } : state
    case 'answerLesson': {
      if (!isTopicUnlocked(state, action.topic)) return state
      const question = nextLessonQuestion(state, action.topic)
      if (!question || question.id !== action.itemId) return state
      const skipped = action.choice === null
      if (!skipped && !validChoice(action.choice!, question.options.length)) return state
      const answer = { topic: action.topic, itemId: question.id, choice: action.choice, correct: !skipped && action.choice === question.correct, skipped, ms: action.ms }
      return { ...state, lessonAnswers: [...state.lessonAnswers, answer] }
    }
    case 'survey': {
      const valid = action.ratings.length === SURVEY.length && action.ratings.every(rating => Number.isInteger(rating) && rating >= 1 && rating <= 5)
      return valid ? { ...state, survey: { ratings: action.ratings, comment: action.comment } } : state
    }
    case 'restore':
      return action.state
  }
}

function validChoice(choice: number, optionCount: number) {
  return Number.isInteger(choice) && choice >= 0 && choice < optionCount
}
