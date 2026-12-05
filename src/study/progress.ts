import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPIC_NUMBERS } from './types.ts'
import type { LessonScreenId, LessonView, ScreenId, StudyState, TopicNumber } from './types.ts'

export function lessonScreen(view: LessonView, topic: TopicNumber): LessonScreenId {
  return `${view}-${topic}`
}

export function parseLessonScreen(screen: ScreenId): { view: LessonView; topic: TopicNumber } | null {
  const match = /^(read|quiz|results)-(\d+)$/.exec(screen)
  if (!match) return null
  const topic = TOPIC_NUMBERS.find(n => n === Number(match[2]))
  return topic ? { view: match[1] as LessonView, topic } : null
}

export function topicAnswers(state: StudyState, topic: TopicNumber) {
  return state.lessonAnswers.filter(answer => answer.topic === topic)
}

export function isTopicComplete(state: StudyState, topic: TopicNumber) {
  return topicAnswers(state, topic).length >= QUIZ[topic - 1].length
}

export function isTopicUnlocked(state: StudyState, topic: TopicNumber) {
  return topic === 1 || isTopicComplete(state, (topic - 1) as TopicNumber)
}

export function topicScore(state: StudyState, topic: TopicNumber) {
  return topicAnswers(state, topic).filter(answer => answer.correct).length
}

export function nextLessonQuestion(state: StudyState, topic: TopicNumber) {
  return QUIZ[topic - 1][topicAnswers(state, topic).length]
}

/** Each topic counts as two halves: reading (done once its quiz is started) and the quiz. */
export function lessonProgress(state: StudyState) {
  const current = parseLessonScreen(state.screen)
  const units = TOPIC_NUMBERS.reduce((sum, topic) => {
    if (isTopicComplete(state, topic)) return sum + 2
    const started = topicAnswers(state, topic).length > 0 || (current?.topic === topic && current.view === 'quiz')
    return sum + (started ? 1 : 0)
  }, 0)
  return units / (TOPIC_NUMBERS.length * 2)
}
