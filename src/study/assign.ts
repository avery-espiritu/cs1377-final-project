import { doc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase.ts'
import { CONDITIONS } from './schedule.ts'
import { participantRef, progressFields } from './persist.ts'
import type { ParticipantCreate } from './persist.ts'
import type { Condition, StudyState } from './types.ts'

export type AssignResult = {
  condition: Condition
  pilot: boolean
  slot: number | null
}

export class AssignError extends Error {
  constructor(message = "Couldn't start, please refresh") {
    super(message)
    this.name = 'AssignError'
  }
}

function readPilotOverride(): Condition | null {
  if (import.meta.env.VITE_ALLOW_PILOT !== 'true') return null
  const params = new URLSearchParams(location.search)
  if (params.get('pilot') !== '1') return null
  const value = params.get('condition')
  return CONDITIONS.includes(value as Condition) ? (value as Condition) : null
}

function device() {
  return { ua: navigator.userAgent, w: window.innerWidth, h: window.innerHeight }
}

function createPayload(state: StudyState, condition: Condition, pilot: boolean, slot?: number): ParticipantCreate {
  return {
    ...progressFields(state),
    condition,
    pilot,
    finishedAt: null,
    consentAt: serverTimestamp(),
    startedAt: serverTimestamp(),
    appVersion: import.meta.env.VITE_APP_VERSION || 'local',
    device: device(),
    ...(slot === undefined ? {} : { slot }),
  }
}

/**
 * Assigns a condition and creates participants/{uid}.
 * Must run after `ready`, and with state already consented and pointing at the first real screen.
 */
export async function assignParticipant(state: StudyState): Promise<AssignResult> {
  const uid = auth.currentUser?.uid
  if (!uid) throw new AssignError()

  const existing = await getDoc(participantRef(uid))
  if (existing.exists()) {
    const data = existing.data()
    return { condition: data.condition as Condition, pilot: !!data.pilot, slot: typeof data.slot === 'number' ? data.slot : null }
  }

  const pilotCondition = readPilotOverride()
  if (pilotCondition) {
    try {
      await runTransaction(db, async tx => {
        tx.set(participantRef(uid), createPayload(state, pilotCondition, true))
      })
      return { condition: pilotCondition, pilot: true, slot: null }
    } catch (error) {
      console.error(error)
      throw new AssignError()
    }
  }

  try {
    const assigned = await runTransaction(db, async tx => {
      const assignmentRef = doc(db, 'meta', 'assignment')
      const snap = await tx.get(assignmentRef)
      if (!snap.exists()) throw new AssignError('Study is not set up yet. Ask the researcher to run the setup script.')
      const { next, schedule } = snap.data() as { next: number; schedule: Condition[] }
      if (!Array.isArray(schedule) || next >= schedule.length) throw new AssignError('All study slots are full.')
      const condition = schedule[next]
      tx.update(assignmentRef, { next: next + 1 })
      tx.set(participantRef(uid), createPayload(state, condition, false, next))
      return { condition, slot: next }
    })
    return { condition: assigned.condition, pilot: false, slot: assigned.slot }
  } catch (error) {
    if (error instanceof AssignError) throw error
    console.error(error)
    throw new AssignError()
  }
}
