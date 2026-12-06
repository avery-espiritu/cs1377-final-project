import type { Condition, LessonAnswer, TestAnswer } from '../study/types.ts'
import { conditionSurveyIds, scaleLabelToScore } from './surveyMap.ts'
import {
  goalsScreenSeconds,
  hiddenIntervals,
  idleIntervals,
  lessonSeconds,
  readTopicSeconds,
  screenVisits,
  totalMs,
  type ExportEvent,
} from './timing.ts'

export type ParticipantDoc = {
  uid: string
  condition: Condition
  slot?: number | null
  appVersion?: string
  consentAt?: unknown
  startedAt?: unknown
  finishedAt?: unknown
  about?: { brown?: string | null; tft?: string | null; firstName?: string; lastName?: string }
  pre?: TestAnswer[]
  post?: TestAnswer[]
  preScore?: number
  postScore?: number
  guessCount?: number | null
  lessonAnswers?: LessonAnswer[]
  rereads?: unknown[]
  survey?: Record<string, string>
  surveyMs?: number | null
  game?: Record<string, unknown>
}

export type Warning = { uid: string; message: string }

function toMillis(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value && typeof value === 'object' && 'toMillis' in value && typeof (value as { toMillis: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis()
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().getTime()
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? null : parsed
  }
  return null
}

export function toIso(value: unknown): string {
  const ms = toMillis(value)
  return ms == null ? '' : new Date(ms).toISOString()
}

export function computeGain(preScore: number | undefined, postScore: number | undefined, finished: boolean): number | '' {
  if (!finished || preScore == null || postScore == null) return ''
  return postScore - preScore
}

function joinIds(value: unknown) {
  if (Array.isArray(value)) return value.filter(item => typeof item === 'string').join(';')
  return ''
}

export function flattenParticipant(doc: ParticipantDoc, events: ExportEvent[]): { row: Record<string, string | number | boolean>; warnings: Warning[] } {
  const warnings: Warning[] = []
  const finished = doc.finishedAt != null
  const condition = doc.condition
  const pre = doc.pre ?? []
  const post = doc.post ?? []
  const lesson = doc.lessonAnswers ?? []
  const survey = doc.survey ?? {}
  const game = doc.game ?? {}

  if (doc.preScore == null) warnings.push({ uid: doc.uid, message: 'missing preScore' })

  const visits = screenVisits(events)
  const hidden = hiddenIntervals(events)
  const idle = idleIntervals(events)

  const startedMs = toMillis(doc.startedAt)
  const finishedMs = toMillis(doc.finishedAt)
  let totalMinutes: number | '' = ''
  if (startedMs != null && finishedMs != null) totalMinutes = Math.round(((finishedMs - startedMs) / 60000) * 100) / 100
  else if (startedMs != null && events.length) {
    const lastT = Math.max(...events.map(event => event.t))
    totalMinutes = Math.round((lastT / 60000) * 100) / 100
  }

  const lessonCorrect = lesson.filter(answer => answer.correct).length
  const lessonSkipped = lesson.filter(answer => answer.skipped).length
  const lessonTotal = lesson.length
  const lessonAccuracy = lessonTotal === 0 ? '' : Math.round((lessonCorrect / lessonTotal) * 1000) / 1000

  const ids = conditionSurveyIds(condition)
  const surveyColumns: Record<string, string | number> = {
    's-1': '',
    's-2': '',
    's-3': '',
    's-4': '',
    's-5': '',
    's-6': '',
    cond_1: '',
    cond_2: '',
    cond_open: '',
  }

  for (const key of ['s-1', 's-2', 's-3', 's-4', 's-5', 's-6'] as const) {
    const score = scaleLabelToScore(survey[key])
    if (survey[key] && score == null) warnings.push({ uid: doc.uid, message: `unknown survey label for ${key}: ${survey[key]}` })
    surveyColumns[key] = score ?? ''
  }

  if (ids.cond1) {
    const score = scaleLabelToScore(survey[ids.cond1])
    if (survey[ids.cond1] && score == null) warnings.push({ uid: doc.uid, message: `unknown survey label for ${ids.cond1}: ${survey[ids.cond1]}` })
    surveyColumns.cond_1 = score ?? ''
  }
  if (ids.cond2) {
    const score = scaleLabelToScore(survey[ids.cond2])
    if (survey[ids.cond2] && score == null) warnings.push({ uid: doc.uid, message: `unknown survey label for ${ids.cond2}: ${survey[ids.cond2]}` })
    surveyColumns.cond_2 = score ?? ''
  }
  if (ids.condOpen) surveyColumns.cond_open = survey[ids.condOpen] ?? ''

  const surveySeconds = typeof doc.surveyMs === 'number' ? Math.round(doc.surveyMs / 1000) : Math.round(dwellFallback(visits, 'survey') / 1000)

  const row: Record<string, string | number | boolean> = {
    uid: doc.uid,
    condition,
    slot: doc.slot ?? '',
    appVersion: doc.appVersion ?? '',
    consentAt: toIso(doc.consentAt),
    startedAt: toIso(doc.startedAt),
    finishedAt: toIso(doc.finishedAt),
    finished,
    totalMinutes,
    about_brown: doc.about?.brown ?? '',
    about_tft: doc.about?.tft ?? '',
    preScore: doc.preScore ?? '',
    postScore: doc.postScore ?? '',
    gain: computeGain(doc.preScore, doc.postScore, finished),
    guessCount: doc.guessCount ?? '',
    lessonCorrect,
    lessonSkipped,
    lessonTotal,
    lessonAccuracy,
    rereadCount: Array.isArray(doc.rereads) ? doc.rereads.length : 0,
    readSeconds_t1: round1(readTopicSeconds(visits, 1, hidden)),
    readSeconds_t2: round1(readTopicSeconds(visits, 2, hidden)),
    readSeconds_t3: round1(readTopicSeconds(visits, 3, hidden)),
    lessonSeconds: round1(lessonSeconds(visits, hidden)),
    goalsScreenSeconds: condition === 'quests' ? round1(goalsScreenSeconds(visits, hidden)) : '',
    idleSeconds: round1(totalMs(idle) / 1000),
    hiddenSeconds: round1(totalMs(hidden) / 1000),
    ...surveyColumns,
    surveySeconds,
    game_points: typeof game.points === 'number' ? game.points : '',
    game_rank: typeof game.rank === 'number' ? game.rank : '',
    game_chosen: joinIds(game.chosen),
    game_earned: joinIds(game.earned),
    game_score: typeof game.score === 'number' ? game.score : '',
  }

  return { row, warnings }
}

function dwellFallback(visits: ReturnType<typeof screenVisits>, screen: string) {
  return visits.filter(visit => visit.screen === screen).reduce((sum, visit) => sum + Math.max(0, visit.end - visit.start), 0)
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

export type AnswerRow = {
  uid: string
  condition: Condition
  phase: 'pre' | 'lesson' | 'post'
  topic: number | ''
  itemId: string
  position: number
  choice: number | ''
  correct: boolean
  skipped: boolean
  ms: number
  timeLeft: number | ''
}

export function flattenAnswers(doc: ParticipantDoc): AnswerRow[] {
  const rows: AnswerRow[] = []
  const condition = doc.condition

  ;(doc.pre ?? []).forEach((answer, position) => {
    rows.push({
      uid: doc.uid,
      condition,
      phase: 'pre',
      topic: '',
      itemId: answer.itemId,
      position,
      choice: answer.choice,
      correct: answer.correct,
      skipped: false,
      ms: answer.ms,
      timeLeft: '',
    })
  })

  const lessonPositions = new Map<string, number>()
  for (const answer of doc.lessonAnswers ?? []) {
    const key = `${answer.topic}:${answer.attempt}`
    const position = lessonPositions.get(key) ?? 0
    lessonPositions.set(key, position + 1)
    rows.push({
      uid: doc.uid,
      condition,
      phase: 'lesson',
      topic: answer.topic,
      itemId: answer.itemId,
      position,
      choice: answer.choice ?? '',
      correct: answer.correct,
      skipped: answer.skipped,
      ms: answer.ms,
      timeLeft: answer.timeLeft ?? '',
    })
  }

  ;(doc.post ?? []).forEach((answer, position) => {
    rows.push({
      uid: doc.uid,
      condition,
      phase: 'post',
      topic: '',
      itemId: answer.itemId,
      position,
      choice: answer.choice,
      correct: answer.correct,
      skipped: false,
      ms: answer.ms,
      timeLeft: '',
    })
  })

  return rows
}

export type EventRow = {
  uid: string
  condition: Condition
  t: number
  at: string
  type: string
  screen: string
  topic: number | ''
  itemId: string
  data: string
}

export function flattenEvents(doc: ParticipantDoc, events: ExportEvent[]): EventRow[] {
  return [...events]
    .sort((a, b) => a.t - b.t)
    .map(event => ({
      uid: doc.uid,
      condition: doc.condition,
      t: event.t,
      at: toIso(event.at),
      type: event.type,
      screen: event.screen ?? '',
      topic: event.topic ?? '',
      itemId: event.itemId ?? '',
      data: event.data == null ? '' : JSON.stringify(event.data),
    }))
}

export function toCsv(rows: Record<string, string | number | boolean>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const escape = (value: string | number | boolean) => {
    const text = String(value)
    return /["\n,\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  return [headers.join(','), ...rows.map(row => headers.map(header => escape(row[header] ?? '')).join(','))].join('\n') + '\n'
}
