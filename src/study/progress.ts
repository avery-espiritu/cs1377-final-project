import { QUIZ } from '../content/lessonQuiz.ts'
import { MAX_QUIZ_ATTEMPTS, TOPIC_NUMBERS } from './types.ts'
import type { LessonAnswer, LessonScreenId, LessonView, ScreenId, StudyState, TopicNumber } from './types.ts'

export function lessonScreen(view: LessonView, topic: TopicNumber): LessonScreenId {
  return `${view}-${topic}`
}

export function parseLessonScreen(screen: ScreenId): { view: LessonView; topic: TopicNumber } | null {
  const match = /^(read|quiz|results)-(\d+)$/.exec(screen)
  if (!match) return null
  const topic = TOPIC_NUMBERS.find(n => n === Number(match[2]))
  return topic ? { view: match[1] as LessonView, topic } : null
}

export function allTopicAnswers(state: StudyState, topic: TopicNumber) {
  return state.lessonAnswers.filter(answer => answer.topic === topic)
}

export function topicAttemptNumbers(state: StudyState, topic: TopicNumber) {
  return [...new Set(allTopicAnswers(state, topic).map(answer => answer.attempt))].sort((a, b) => a - b)
}

export function answersForAttempt(state: StudyState, topic: TopicNumber, attempt: number) {
  return allTopicAnswers(state, topic).filter(answer => answer.attempt === attempt)
}

export function isAttemptComplete(state: StudyState, topic: TopicNumber, attempt: number) {
  return answersForAttempt(state, topic, attempt).length >= QUIZ[topic - 1].length
}

export function completedAttemptCount(state: StudyState, topic: TopicNumber) {
  return topicAttemptNumbers(state, topic).filter(attempt => isAttemptComplete(state, topic, attempt)).length
}

/** Active attempt: an unfinished run, a pending retake, or the next first attempt. */
export function currentAttempt(state: StudyState, topic: TopicNumber) {
  const attempts = topicAttemptNumbers(state, topic)
  const latest = attempts.at(-1)
  if (latest !== undefined && !isAttemptComplete(state, topic, latest)) return latest

  const completed = completedAttemptCount(state, topic)
  const pending = state.quizRetakes
    .filter(retake => retake.topic === topic && retake.attempt === completed + 1)
    .at(-1)
  if (pending) return pending.attempt

  return completed === 0 ? 1 : completed
}

/** Answers for the active or latest attempt (UI + scoring). */
export function topicAnswers(state: StudyState, topic: TopicNumber): LessonAnswer[] {
  return answersForAttempt(state, topic, currentAttempt(state, topic))
}

export function isTopicComplete(state: StudyState, topic: TopicNumber) {
  return completedAttemptCount(state, topic) >= 1
}

export function isQuizOpen(state: StudyState, topic: TopicNumber) {
  const attempt = currentAttempt(state, topic)
  return !isAttemptComplete(state, topic, attempt)
}

export function canRetakeQuiz(state: StudyState, topic: TopicNumber) {
  if (!isTopicComplete(state, topic)) return false
  if (isQuizOpen(state, topic)) return false
  return completedAttemptCount(state, topic) < MAX_QUIZ_ATTEMPTS
}

export function isTopicUnlocked(state: StudyState, topic: TopicNumber) {
  return topic === 1 || isTopicComplete(state, (topic - 1) as TopicNumber)
}

export function topicScore(state: StudyState, topic: TopicNumber) {
  const completed = topicAttemptNumbers(state, topic).filter(n => isAttemptComplete(state, topic, n))
  const attempt = completed.at(-1) ?? currentAttempt(state, topic)
  return answersForAttempt(state, topic, attempt).filter(answer => answer.correct).length
}

export function nextLessonQuestion(state: StudyState, topic: TopicNumber) {
  const attempt = currentAttempt(state, topic)
  if (isAttemptComplete(state, topic, attempt)) return undefined
  return QUIZ[topic - 1][answersForAttempt(state, topic, attempt).length]
}

/** Each topic counts as two halves: reading (done once its quiz is started) and the quiz. */
export function lessonProgress(state: StudyState) {
  const current = parseLessonScreen(state.screen)
  const units = TOPIC_NUMBERS.reduce((sum, topic) => {
    if (isTopicComplete(state, topic)) return sum + 2
    const started = allTopicAnswers(state, topic).length > 0 || (current?.topic === topic && current.view === 'quiz')
    return sum + (started ? 1 : 0)
  }, 0)
  return units / (TOPIC_NUMBERS.length * 2)
}
