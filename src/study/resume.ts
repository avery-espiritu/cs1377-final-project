import type { DocumentData, Timestamp } from 'firebase/firestore'
import type { Condition, LessonAnswer, QuizRetake, ScreenId, StudyState } from './types.ts'

function millis(value: unknown, fallback: number) {
  if (typeof value === 'number') return value
  if (value && typeof value === 'object' && 'toMillis' in value) return (value as Timestamp).toMillis()
  return fallback
}

/** Rebuilds in-app study state from a participants/{uid} document. */
export function stateFromDoc(data: DocumentData): { state: StudyState; finished: boolean } {
  const finished = data.finishedAt != null
  const startedAt = millis(data.startedAt, Date.now())
  return {
    finished,
    state: {
      condition: data.condition as Condition,
      screen: (finished ? 'done' : data.screen) as ScreenId,
      startedAt,
      consentAt: millis(data.consentAt, startedAt),
      about: {
        tft: data.about?.tft ?? data.about?.ttt ?? null,
        brown: data.about?.brown ?? null,
        firstName: data.about?.firstName ?? '',
        lastName: data.about?.lastName ?? '',
      },
      pre: data.pre ?? [],
      post: data.post ?? [],
      preScore: data.preScore ?? 0,
      postScore: data.postScore ?? 0,
      guessCount: data.guessCount ?? null,
      lessonAnswers: normalizeLessonAnswers(data.lessonAnswers),
      quizRetakes: (data.quizRetakes ?? []) as QuizRetake[],
      rereads: data.rereads ?? [],
      survey: data.survey ?? {},
      surveyMs: data.surveyMs ?? null,
      game: data.game && typeof data.game === 'object' ? (data.game as Record<string, unknown>) : {},
      completionCode: data.completionCode ?? '',
    },
  }
}

function normalizeLessonAnswers(raw: unknown): LessonAnswer[] {
  if (!Array.isArray(raw)) return []
  return raw.map(answer => {
    const row = answer as LessonAnswer
    return { ...row, attempt: typeof row.attempt === 'number' ? row.attempt : 1 }
  })
}
