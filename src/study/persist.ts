import { deleteField, doc, serverTimestamp, setDoc } from 'firebase/firestore'
import type { FieldValue } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { Condition, StudyState } from './types.ts'

/** Fields written on every screen change. Never includes condition, slot or consentAt. */
export type ParticipantProgress = {
  screen: StudyState['screen']
  about: StudyState['about']
  pre: StudyState['pre']
  post: StudyState['post']
  preScore: number
  postScore: number
  guessCount: number | null
  lessonAnswers: StudyState['lessonAnswers']
  quizRetakes: StudyState['quizRetakes']
  rereads: StudyState['rereads']
  survey: StudyState['survey']
  surveyMs: number | null
  completionCode: string
  game: Record<string, unknown>
}

export type ParticipantCreate = Omit<ParticipantProgress, 'game'> & {
  condition: Condition
  slot: number
  finishedAt: null
  consentAt: FieldValue
  startedAt: FieldValue
  appVersion: string
  device: { ua: string; w: number; h: number }
  game: Record<string, unknown>
  /** TEMP testing flag for forced condition picks. Remove with the picker. */
  testOverride?: true
}

/** Firestore rejects `undefined`; strip it so setDoc never throws synchronously. */
export function stripUndefined(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripUndefined)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      if (child !== undefined) out[key] = stripUndefined(child)
    }
    return out
  }
  return value
}

/**
 * Game map is merge-written, so omitted keys linger in Firestore.
 * Clear returnScreen with deleteField when it is not set in memory.
 */
export function gameForWrite(game: Record<string, unknown>) {
  const cleaned = stripUndefined(game) as Record<string, unknown>
  if (!('returnScreen' in cleaned)) cleaned.returnScreen = deleteField()
  return cleaned
}

export function progressFields(state: StudyState): ParticipantProgress {
  return {
    screen: state.screen,
    about: state.about,
    pre: state.pre,
    post: state.post,
    preScore: state.preScore,
    postScore: state.postScore,
    guessCount: state.guessCount,
    lessonAnswers: state.lessonAnswers,
    quizRetakes: state.quizRetakes,
    rereads: state.rereads,
    survey: state.survey,
    surveyMs: state.surveyMs,
    completionCode: state.completionCode,
    // Plain object for creates (set without merge). Saves use gameForWrite instead.
    game: stripUndefined(state.game) as Record<string, unknown>,
  }
}

export function participantRef(uid: string) {
  return doc(db, 'participants', uid)
}

export function saveProgress(uid: string, state: StudyState) {
  return setDoc(participantRef(uid), { ...progressFields(state), game: gameForWrite(state.game) }, { merge: true })
}

/** Final write after the survey: progress fields + finishedAt. Locks the doc under the rules. */
export function saveFinished(uid: string, state: StudyState) {
  return setDoc(participantRef(uid), { ...progressFields(state), game: gameForWrite(state.game), finishedAt: serverTimestamp() }, { merge: true })
}
