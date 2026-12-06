import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore'
import type { Firestore } from 'firebase/firestore'
import { db } from '../firebase.ts'
import type { ScreenId, TopicNumber } from './types.ts'

export type StudyEvent = {
  t: number
  type: string
  screen: ScreenId
  topic?: TopicNumber
  itemId?: string
  data?: Record<string, unknown>
}

type QueuedEvent = StudyEvent & { at: ReturnType<typeof serverTimestamp> }

const FLUSH_MS = 5000

let queue: QueuedEvent[] = []
let uid: string | null = null
let startedAt = 0
let enabled = false
let flushTimer: ReturnType<typeof setInterval> | null = null
let firestore: Firestore = db

/** Test seam: swap in a mock Firestore. */
export function configureLogger(options: { db?: Firestore } = {}) {
  if (options.db) firestore = options.db
}

export function startLogging(participantUid: string, studyStartedAt: number) {
  uid = participantUid
  startedAt = studyStartedAt
  enabled = true
  if (!flushTimer) flushTimer = setInterval(() => {
    void flushEvents()
  }, FLUSH_MS)
}

export function stopLogging() {
  enabled = false
  uid = null
  if (flushTimer) {
    clearInterval(flushTimer)
    flushTimer = null
  }
}

export function logEvent(type: string, fields: Omit<StudyEvent, 't' | 'type'> & { t?: number }) {
  if (!enabled || !uid) return
  const event: QueuedEvent = {
    t: fields.t ?? Date.now() - startedAt,
    type,
    screen: fields.screen,
    at: serverTimestamp(),
  }
  if (fields.topic !== undefined) event.topic = fields.topic
  if (fields.itemId !== undefined) event.itemId = fields.itemId
  if (fields.data !== undefined) event.data = fields.data
  queue.push(event)
}

/** Writes the queue as one batch of auto-id docs under participants/{uid}/events. */
export async function flushEvents() {
  if (!uid || queue.length === 0) return
  const batchUid = uid
  const events = queue
  queue = []
  const batch = writeBatch(firestore)
  const eventsCol = collection(firestore, 'participants', batchUid, 'events')
  for (const event of events) {
    const payload: Record<string, unknown> = { t: event.t, at: event.at, type: event.type, screen: event.screen }
    if (event.topic !== undefined) payload.topic = event.topic
    if (event.itemId !== undefined) payload.itemId = event.itemId
    if (event.data !== undefined) payload.data = event.data
    batch.set(doc(eventsCol), payload)
  }
  try {
    await batch.commit()
  } catch (error) {
    console.error('Failed to flush study events', error)
    queue = events.concat(queue)
  }
}

/** Visible for tests. */
export function pendingEvents() {
  return queue.slice()
}

export function resetLoggerForTests() {
  queue = []
  uid = null
  startedAt = 0
  enabled = false
  if (flushTimer) {
    clearInterval(flushTimer)
    flushTimer = null
  }
  firestore = db
}
