import { QUIZ } from '../content/lessonQuiz.ts'
import { SHARED_SURVEY } from '../content/survey.ts'
import { POST_ORDER, TEST } from '../content/test.ts'
import { getGameLayer } from '../game/layers.ts'
import { buildFlow } from '../study/flow.ts'
import { createInitialState, studyReducer } from '../study/reducer.ts'
import type { StudyAction } from '../study/reducer.ts'
import { TOPIC_NUMBERS } from '../study/types.ts'
import type { ScreenId, StudyState } from '../study/types.ts'

const wrong = (correct: number, optionCount: number) => (correct + 1) % optionCount

/** Builds a plausible state for landing on `target`, with every earlier screen answered. Dev only. */
export function devStateFor(target: ScreenId, current: StudyState): StudyState {
  const flow = buildFlow(current.condition)
  const passed = (screen: ScreenId) => flow.indexOf(screen) < flow.indexOf(target)
  const now = Date.now()
  let state = createInitialState({ now, completionCode: current.completionCode, condition: current.condition })
  const apply = (action: StudyAction) => {
    state = studyReducer(state, action)
  }

  if (passed('welcome')) apply({ type: 'consent', at: now })
  if (passed('about')) apply({ type: 'about', about: { tft: 'Yes', brown: 'Yes', firstName: 'Alex', lastName: 'Student' } })
  if (passed('pre')) TEST.forEach((item, i) => apply({ type: 'answerTest', phase: 'pre', itemId: item.id, choice: i < 2 ? item.correct : wrong(item.correct, item.options.length), ms: 5000 }))
  if (passed('guess')) apply({ type: 'guessCount', count: 4 })
  for (const topic of TOPIC_NUMBERS) {
    if (!passed(`quiz-${topic}`)) continue
    QUIZ[topic - 1].forEach((question, i) =>
      apply({ type: 'answerLesson', topic, itemId: question.id, choice: i === 1 ? wrong(question.correct, question.options.length) : question.correct, ms: 6000 }),
    )
  }
  if (passed('post')) POST_ORDER.forEach((index, i) => apply({ type: 'answerTest', phase: 'post', itemId: TEST[index].id, choice: i === 0 ? wrong(TEST[index].correct, TEST[index].options.length) : TEST[index].correct, ms: 4000 }))
  if (passed('survey')) {
    const items = [...SHARED_SURVEY, ...getGameLayer(current.condition).surveyItems]
    const answers = Object.fromEntries(items.map((item, i) => [item.id, item.kind === 'scale' ? (i % 4) + 1 : 'Sample open answer']))
    apply({ type: 'survey', answers, ms: 60000 })
  }
  return { ...state, screen: target }
}
