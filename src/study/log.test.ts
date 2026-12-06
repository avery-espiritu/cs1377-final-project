import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureLogger, flushEvents, logEvent, pendingEvents, resetLoggerForTests, startLogging } from './log.ts'

function mockDb() {
  const sets: Record<string, unknown>[] = []
  const batch = {
    set: (_ref: unknown, data: Record<string, unknown>) => {
      sets.push(data)
    },
    commit: vi.fn(async () => undefined),
  }
  const db = {
    batchSets: sets,
    batch,
  }
  return db
}

vi.mock('firebase/firestore', async () => {
  const actual = await vi.importActual<typeof import('firebase/firestore')>('firebase/firestore')
  return {
    ...actual,
    writeBatch: (db: { batch: unknown }) => db.batch,
    collection: () => ({ path: 'events' }),
    doc: () => ({ id: 'auto' }),
    serverTimestamp: () => ({ __sentinel: 'serverTimestamp' }),
  }
})

vi.mock('../firebase.ts', () => ({
  db: {},
  auth: {},
  ready: Promise.resolve({ user: { uid: 'test' } }),
}))

describe('event queue', () => {
  afterEach(() => {
    resetLoggerForTests()
    vi.clearAllMocks()
  })

  it('does nothing before startLogging', async () => {
    logEvent('screen_enter', { screen: 'welcome' })
    expect(pendingEvents()).toHaveLength(0)
    await flushEvents()
  })

  it('queues events and flushes them as one batch', async () => {
    const db = mockDb()
    configureLogger({ db: db as never })
    startLogging('uid-1', Date.now() - 1000)
    logEvent('screen_enter', { screen: 'about' })
    logEvent('answer', { screen: 'pre', itemId: 'test-1', data: { choice: 2 } })
    expect(pendingEvents()).toHaveLength(2)

    await flushEvents()
    expect(pendingEvents()).toHaveLength(0)
    expect(db.batch.commit).toHaveBeenCalledOnce()
    expect(db.batchSets).toHaveLength(2)
    expect(Object.keys(db.batchSets[0]).sort()).toEqual(['at', 'screen', 't', 'type'])
    expect(db.batchSets[1]).toMatchObject({ type: 'answer', itemId: 'test-1', screen: 'pre' })
    expect(Object.keys(db.batchSets[1]).sort()).toEqual(['at', 'data', 'itemId', 'screen', 't', 'type'])
  })

  it('re-queues events if the batch commit fails', async () => {
    const db = mockDb()
    db.batch.commit = vi.fn(async () => {
      throw new Error('offline')
    })
    configureLogger({ db: db as never })
    startLogging('uid-1', Date.now())
    logEvent('visibility', { screen: 'read-1', data: { state: 'hidden' } })
    await flushEvents()
    expect(pendingEvents()).toHaveLength(1)
  })
})
