import { doc, getDoc, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase.ts'
import { participantRef, progressFields } from './persist.ts'
import type { ParticipantCreate } from './persist.ts'
import { CONDITIONS } from './schedule.ts'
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

function createPayload(state: StudyState, condition: Condition, slot: number, testOverride = false): ParticipantCreate {
  return {
    ...progressFields(state),
    condition,
    slot,
    finishedAt: null,
    consentAt: serverTimestamp(),
    startedAt: serverTimestamp(),
    appVersion: import.meta.env.VITE_APP_VERSION || 'local',
    device: device(),
    ...(testOverride ? { testOverride: true } : {}),
  }
}

export function isCondition(value: string): value is Condition {
  return (CONDITIONS as string[]).includes(value)
}

/**
 * Assigns a condition from the schedule and creates participants/{uid}.
 * Must run after `ready`, and with state already consented.
 *
 * TEMP: `forceCondition` is for the testing picker (VITE_ALLOW_CONDITION_PICKER). Remove later.
 */
export async function assignParticipant(state: StudyState, forceCondition?: Condition): Promise<AssignResult> {
  const uid = auth.currentUser?.uid
  if (!uid) throw new AssignError()

  const existing = await getDoc(participantRef(uid))
  if (existing.exists()) {
    const data = existing.data()
    return {
      condition: data.condition as Condition,
      slot: typeof data.slot === 'number' ? data.slot : -1,
    }
  }

  if (forceCondition) {
    try {
      await setDoc(participantRef(uid), createPayload(state, forceCondition, -1, true))
      return { condition: forceCondition, slot: -1 }
    } catch (error) {
      console.error(error)
      const code = error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : ''
      if (code.includes('permission-denied')) {
        throw new AssignError('Condition picker needs updated Firestore rules published in the Firebase console.')
      }
      throw new AssignError()
    }
  }

  try {
    return await runTransaction(db, async tx => {
      const assignmentRef = doc(db, 'meta', 'assignment')
      const snap = await tx.get(assignmentRef)
      if (!snap.exists()) throw new AssignError('Study is not set up yet. Ask the researcher to run the setup script.')
      const { next, schedule } = snap.data() as { next: number; schedule: Condition[] }
      if (!Array.isArray(schedule) || next >= schedule.length) throw new AssignError('All study slots are full.')
      const condition = schedule[next]
      tx.update(assignmentRef, { next: next + 1 })
      tx.set(participantRef(uid), createPayload(state, condition, next))
      return { condition, slot: next }
    })
  } catch (error) {
    if (error instanceof AssignError) throw error
    console.error(error)
    throw new AssignError()
  }
}
