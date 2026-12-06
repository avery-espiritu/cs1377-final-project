/**
 * Read-only Firestore export → CSV files under data/ (or --out DIR).
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=keys/cs1377-final-firebase-admin.json npm run export
 *   GOOGLE_APPLICATION_CREDENTIALS=… npm run export -- --out ./data
 */
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import type { ServiceAccount } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  flattenAnswers,
  flattenEvents,
  flattenParticipant,
  toCsv,
  type ParticipantDoc,
  type Warning,
} from '../src/export/flatten.ts'
import type { ExportEvent } from '../src/export/timing.ts'
import type { Condition } from '../src/study/types.ts'

const PARTICIPANT_HEADERS = [
  'uid',
  'condition',
  'slot',
  'appVersion',
  'consentAt',
  'startedAt',
  'finishedAt',
  'finished',
  'totalMinutes',
  'about_brown',
  'about_tft',
  'preScore',
  'postScore',
  'gain',
  'guessCount',
  'lessonCorrect',
  'lessonSkipped',
  'lessonTotal',
  'lessonAccuracy',
  'rereadCount',
  'readSeconds_t1',
  'readSeconds_t2',
  'readSeconds_t3',
  'lessonSeconds',
  'goalsScreenSeconds',
  'idleSeconds',
  'hiddenSeconds',
  's-1',
  's-2',
  's-3',
  's-4',
  's-5',
  's-6',
  'cond_1',
  'cond_2',
  'cond_open',
  'surveySeconds',
  'game_points',
  'game_rank',
  'game_chosen',
  'game_earned',
  'game_score',
] as const

const ANSWER_HEADERS = ['uid', 'condition', 'phase', 'topic', 'itemId', 'position', 'choice', 'correct', 'skipped', 'ms', 'timeLeft'] as const
const EVENT_HEADERS = ['uid', 'condition', 't', 'at', 'type', 'screen', 'topic', 'itemId', 'data'] as const
const CREDIT_HEADERS = ['firstName', 'lastName', 'at'] as const

function outDirFromArgs(argv: string[]) {
  const index = argv.indexOf('--out')
  if (index === -1) return 'data'
  const value = argv[index + 1]
  if (!value || value.startsWith('--')) {
    console.error('Expected a directory after --out')
    process.exit(1)
  }
  return value
}

function writeCsv(path: string, headers: readonly string[], rows: Record<string, string | number | boolean>[]) {
  if (rows.length === 0) {
    writeFileSync(path, `${headers.join(',')}\n`)
    return
  }
  const ordered = rows.map(row => {
    const next: Record<string, string | number | boolean> = {}
    for (const header of headers) next[header] = row[header] ?? ''
    return next
  })
  writeFileSync(path, toCsv(ordered))
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
if (!keyPath) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your service-account JSON path.')
  process.exit(1)
}

const outDir = resolve(outDirFromArgs(process.argv.slice(2)))
mkdirSync(outDir, { recursive: true })

const serviceAccount = JSON.parse(readFileSync(keyPath, 'utf8')) as ServiceAccount & { project_id: string }

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount), projectId: serviceAccount.project_id })
}

const db = getFirestore()

const participantSnap = await db.collection('participants').get()
const participantRows: Record<string, string | number | boolean>[] = []
const answerRows: Record<string, string | number | boolean>[] = []
const eventRows: Record<string, string | number | boolean>[] = []
const warnings: Warning[] = []

const counts: Record<Condition, { started: number; finished: number }> = {
  control: { started: 0, finished: 0 },
  leaderboard: { started: 0, finished: 0 },
  quests: { started: 0, finished: 0 },
  timed: { started: 0, finished: 0 },
}

const docs = participantSnap.docs
  .map(doc => ({ id: doc.id, data: doc.data() as Omit<ParticipantDoc, 'uid'> }))
  .sort((a, b) => a.id.localeCompare(b.id))

for (const { id, data } of docs) {
  const doc: ParticipantDoc = { ...data, uid: id }
  const condition = doc.condition
  if (condition in counts) {
    counts[condition].started += 1
    if (doc.finishedAt != null) counts[condition].finished += 1
  } else {
    warnings.push({ uid: id, message: `unknown condition: ${String(condition)}` })
  }

  const eventsSnap = await db.collection('participants').doc(id).collection('events').get()
  const events: ExportEvent[] = eventsSnap.docs.map(eventDoc => {
    const value = eventDoc.data() as ExportEvent
    return {
      t: typeof value.t === 'number' ? value.t : 0,
      type: String(value.type ?? ''),
      screen: value.screen,
      topic: value.topic,
      itemId: value.itemId,
      data: value.data,
      at: value.at,
    }
  })

  const { row, warnings: rowWarnings } = flattenParticipant(doc, events)
  participantRows.push(row)
  warnings.push(...rowWarnings)
  answerRows.push(...flattenAnswers(doc))
  eventRows.push(...flattenEvents(doc, events))
}

eventRows.sort((a, b) => {
  const uid = String(a.uid).localeCompare(String(b.uid))
  if (uid !== 0) return uid
  return Number(a.t) - Number(b.t)
})

writeCsv(resolve(outDir, 'participants.csv'), PARTICIPANT_HEADERS, participantRows)
writeCsv(resolve(outDir, 'answers.csv'), ANSWER_HEADERS, answerRows)
writeCsv(resolve(outDir, 'events.csv'), EVENT_HEADERS, eventRows)

const creditSnap = await db.collection('credit').limit(1).get()
if (!creditSnap.empty) {
  const allCredit = await db.collection('credit').get()
  const creditRows = allCredit.docs.map(doc => {
    const data = doc.data() as { firstName?: string; lastName?: string; at?: unknown }
    const at =
      data.at && typeof data.at === 'object' && 'toDate' in data.at
        ? (data.at as { toDate: () => Date }).toDate().toISOString()
        : typeof data.at === 'string'
          ? data.at
          : ''
    return {
      firstName: data.firstName ?? '',
      lastName: data.lastName ?? '',
      at,
    }
  })
  writeCsv(resolve(outDir, 'credit.csv'), CREDIT_HEADERS, creditRows)
  console.log(`Wrote credit.csv (${creditRows.length} rows)`)
}

console.log(`Wrote ${participantRows.length} participants, ${answerRows.length} answers, ${eventRows.length} events → ${outDir}`)
console.log('Per condition (finished / started):')
for (const condition of Object.keys(counts) as Condition[]) {
  const { finished, started } = counts[condition]
  console.log(`  ${condition}: ${finished} / ${started}`)
}

if (warnings.length) {
  console.log(`Warnings (${warnings.length}):`)
  for (const warning of warnings) console.log(`  ${warning.uid}: ${warning.message}`)
} else {
  console.log('No data warnings.')
}
