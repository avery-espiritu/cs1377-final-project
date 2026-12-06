/**
 * One-time (or --reset) write of meta/assignment for condition balancing.
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=keys/cs1377-final-firebase-admin.json npm run setup
 *   GOOGLE_APPLICATION_CREDENTIALS=keys/cs1377-final-firebase-admin.json npm run setup -- --reset
 */
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import type { ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { readFileSync } from 'node:fs'
import { buildSchedule, SCHEDULE_SEED } from '../src/study/schedule.ts'

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
if (!keyPath) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your service-account JSON path.')
  process.exit(1)
}

const reset = process.argv.includes('--reset')
const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8')) as ServiceAccount & { project_id: string }

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount), projectId: serviceAccount.project_id })
}

const db = getFirestore()
const ref = db.doc('meta/assignment')
const existing = await ref.get()

if (existing.exists && !reset) {
  console.error('meta/assignment already exists. Re-run with --reset to overwrite.')
  process.exit(1)
}

const schedule = buildSchedule(SCHEDULE_SEED)
await ref.set({ next: 0, schedule })
console.log(`Wrote meta/assignment (seed ${SCHEDULE_SEED}, ${schedule.length} slots${reset ? ', reset' : ''}).`)
