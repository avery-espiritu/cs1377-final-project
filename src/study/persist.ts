import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import type { FieldValue } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { Condition, StudyState } from './types.ts'

/** Fields written on every screen change. Never includes condition, slot, pilot or consentAt. */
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

export type ParticipantCreate = ParticipantProgress & {
  condition: Condition
  pilot: boolean
  finishedAt: null
  consentAt: FieldValue
  startedAt: FieldValue
  appVersion: string
  device: { ua: string; w: number; h: number }
  /** Present only for non-pilot assignments. */
  slot?: number
}

export function progressFields(state: StudyState, game: Record<string, unknown> = {}): ParticipantProgress {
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
    game,
  }
}

export function participantRef(uid: string) {
  return doc(db, 'participants', uid)
}

export function saveProgress(uid: string, state: StudyState, game: Record<string, unknown> = {}) {
  return setDoc(participantRef(uid), progressFields(state, game), { merge: true })
}

/** Final write after the survey: progress fields + finishedAt. Locks the doc under the rules. */
export function saveFinished(uid: string, state: StudyState, game: Record<string, unknown> = {}) {
  return setDoc(participantRef(uid), { ...progressFields(state, game), finishedAt: serverTimestamp() }, { merge: true })
}
