import { SCALE_LABELS, SHARED_SURVEY } from '../content/survey.ts'
import { POST_ORDER, TEST } from '../content/test.ts'
import { getGameLayer } from '../game/layers.ts'
import { canRetakeQuiz, completedAttemptCount, currentAttempt, isQuizOpen, isTopicComplete, isTopicUnlocked, lessonScreen, nextLessonQuestion, parseLessonScreen } from './progress.ts'
import type { AboutAnswer, Condition, ScreenId, StudyState, TopicNumber } from './types.ts'

export type StudyAction =
  | { type: 'goTo'; screen: ScreenId; at: number }
  | { type: 'consent'; at: number }
  | { type: 'about'; about: { tft: AboutAnswer; brown: AboutAnswer; firstName: string; lastName: string } }
  | { type: 'answerTest'; phase: 'pre' | 'post'; itemId: string; choice: number; ms: number }
  | { type: 'guessCount'; count: number }
  | { type: 'answerLesson'; topic: TopicNumber; itemId: string; choice: number | null; ms: number; timeLeft?: number }
  | { type: 'retakeQuiz'; topic: TopicNumber; at: number }
  | { type: 'setGame'; game: Record<string, unknown> }
  /** Scale answers arrive as 1-4 from the UI; they are stored as SCALE_LABELS strings. */
  | { type: 'survey'; answers: Record<string, number | string>; ms: number }
  | { type: 'assign'; condition: Condition; at: number }
  | { type: 'restore'; state: StudyState }

export function createInitialState({ now, completionCode, condition = 'control' }: { now: number; completionCode: string; condition?: Condition }): StudyState {
  return {
    condition,
    screen: 'welcome',
    startedAt: now,
    consentAt: null,
    about: { tft: null, brown: null, firstName: '', lastName: '' },
    pre: [],
    post: [],
    preScore: 0,
    postScore: 0,
    guessCount: null,
    lessonAnswers: [],
    quizRetakes: [],
    rereads: [],
    survey: {},
    surveyMs: null,
    game: {},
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
      const quizFinished = complete && !isQuizOpen(state, lesson.topic)
      const screen = lesson.view === 'quiz' && quizFinished ? lessonScreen('results', lesson.topic) : action.screen
      const reread = lesson.view === 'read' && complete && state.screen !== screen
      return { ...state, screen, rereads: reread ? [...state.rereads, { topic: lesson.topic, at: action.at }] : state.rereads }
    }
    case 'consent':
      return { ...state, consentAt: state.consentAt ?? action.at }
    case 'assign':
      return { ...state, condition: action.condition, consentAt: state.consentAt ?? action.at }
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
      const attempt = currentAttempt(state, action.topic)
      const question = nextLessonQuestion(state, action.topic)
      if (!question || question.id !== action.itemId) return state
      const skipped = action.choice === null
      if (!skipped && !validChoice(action.choice!, question.options.length)) return state
      const answer = {
        topic: action.topic,
        attempt,
        itemId: question.id,
        choice: action.choice,
        correct: !skipped && action.choice === question.correct,
        skipped,
        ms: action.ms,
        ...(action.timeLeft !== undefined ? { timeLeft: action.timeLeft } : {}),
      }
      return { ...state, lessonAnswers: [...state.lessonAnswers, answer] }
    }
    case 'setGame':
      return { ...state, game: action.game }
    case 'retakeQuiz': {
      if (!canRetakeQuiz(state, action.topic)) return state
      const attempt = completedAttemptCount(state, action.topic) + 1
      return {
        ...state,
        screen: lessonScreen('quiz', action.topic),
        quizRetakes: [...state.quizRetakes, { topic: action.topic, attempt, at: action.at }],
      }
    }
    case 'survey': {
      const survey = cleanSurvey(state, action.answers)
      return survey ? { ...state, survey, surveyMs: action.ms } : state
    }
    case 'restore':
      return action.state
  }
}

/** Keeps only this condition's items; returns null if a required scale item is missing or out of range. */
function cleanSurvey(state: StudyState, answers: Record<string, number | string>) {
  const survey: Record<string, string> = {}
  for (const item of [...SHARED_SURVEY, ...getGameLayer(state.condition).surveyItems]) {
    const answer = answers[item.id]
    if (item.kind === 'scale') {
      if (typeof answer === 'number' && validChoice(answer - 1, SCALE_LABELS.length)) survey[item.id] = SCALE_LABELS[answer - 1]
      else if (item.required) return null
    } else if (typeof answer === 'string' && answer.trim()) {
      survey[item.id] = answer.trim()
    }
  }
  return survey
}

function validChoice(choice: number, optionCount: number) {
  return Number.isInteger(choice) && choice >= 0 && choice < optionCount
}
