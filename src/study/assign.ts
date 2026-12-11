import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase.ts'
import { participantRef, progressFields } from './persist.ts'
import type { ParticipantCreate } from './persist.ts'
import type { Condition, StudyState } from './types.ts'

export type AssignResult = {
  condition: Condition
  slot: number
}

export class AssignError extends Error {
  constructor(message = "Couldn't start, please refresh") {
    super(message)
    this.name = 'AssignError'
  }
}

function device() {
  return { ua: navigator.userAgent, w: window.innerWidth, h: window.innerHeight }
}

function createPayload(state: StudyState, condition: Condition, slot: number): ParticipantCreate {
  return {
    ...progressFields(state),
    condition,
    slot,
    finishedAt: null,
    consentAt: serverTimestamp(),
    startedAt: serverTimestamp(),
    appVersion: import.meta.env.VITE_APP_VERSION || 'local',
    device: device(),
  }
}

const ASSIGN_TIMEOUT_MS = 15_000
const TIMEOUT_MESSAGE = 'Taking too long to connect. Please try again, or try Chrome/Firefox if you are on Safari.'

/** Rejects with an AssignError naming the step that stalled, so the browser console shows where it hung. */
function withTimeout<T>(promise: Promise<T>, ms: number, step: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      console.error(`[assign] timed out after ${ms}ms during: ${step}`)
      reject(new AssignError(TIMEOUT_MESSAGE))
    }, ms)
    promise.then(
      value => {
        window.clearTimeout(timer)
        resolve(value)
      },
      error => {
        window.clearTimeout(timer)
        reject(error)
      },
    )
  })
}

/**
 * Assigns a condition from the schedule and creates participants/{uid}.
 * Must run after `ready`, and with state already consented.
 */
export async function assignParticipant(state: StudyState): Promise<AssignResult> {
  const uid = auth.currentUser?.uid
  if (!uid) throw new AssignError()

  try {
    console.info('[assign] reading existing participant doc')
    const existing = await withTimeout(getDoc(participantRef(uid)), ASSIGN_TIMEOUT_MS, 'reading existing participant doc')
    if (existing.exists()) {
      const data = existing.data()
      return {
        condition: data.condition as Condition,
        slot: typeof data.slot === 'number' ? data.slot : -1,
      }
    }

    console.info('[assign] running schedule transaction')
    return await withTimeout(
      runTransaction(db, async tx => {
        const assignmentRef = doc(db, 'meta', 'assignment')
        const snap = await tx.get(assignmentRef)
        if (!snap.exists()) throw new AssignError('Study is not set up yet. Ask the researcher to run the setup script.')
        const { next, schedule } = snap.data() as { next: number; schedule: Condition[] }
        if (!Array.isArray(schedule) || next >= schedule.length) throw new AssignError('All study slots are full.')
        const condition = schedule[next]
        tx.update(assignmentRef, { next: next + 1 })
        tx.set(participantRef(uid), createPayload(state, condition, next))
        return { condition, slot: next }
      }),
      ASSIGN_TIMEOUT_MS,
      'running schedule transaction',
    )
  } catch (error) {
    if (error instanceof AssignError) throw error
    console.error(error)
    throw new AssignError()
  }
}
