import { getGameLayer } from '../game/layers.ts'
import { parseLessonScreen } from './progress.ts'
import { TOPIC_NUMBERS } from './types.ts'
import type { Condition, ScreenId } from './types.ts'

export function buildFlow(condition: Condition): ScreenId[] {
  const flow: ScreenId[] = [
    'welcome',
    'about',
    'pre',
    'guess',
    ...TOPIC_NUMBERS.flatMap(topic => [`read-${topic}`, `quiz-${topic}`, `results-${topic}`] as const),
    'post',
    'survey',
    'done',
  ]
  for (const extra of getGameLayer(condition).extraScreens) flow.splice(flow.indexOf(extra.after) + 1, 0, extra.id)
  return flow
}

export function nextScreen(flow: ScreenId[], current: ScreenId): ScreenId | undefined {
  const index = flow.indexOf(current)
  return index === -1 ? undefined : flow[index + 1]
}

/** Lesson screens and condition-specific screens; the only places game elements may appear. */
export function isLessonArea(screen: ScreenId) {
  return parseLessonScreen(screen) !== null || screen === 'goals' || screen === 'brief-leaderboard' || screen === 'brief-timed'
}

const steps: Partial<Record<ScreenId, number>> = { welcome: 0, about: 0, pre: 1, guess: 1, post: 3, survey: 4, done: 5 }

/** Index into STEPS for the header stepper; 5 means every step is done. */
export function stepFor(screen: ScreenId) {
  return isLessonArea(screen) ? 2 : (steps[screen] ?? 0)
}
