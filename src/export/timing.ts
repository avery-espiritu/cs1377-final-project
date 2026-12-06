import type { ScreenId } from '../study/types.ts'

export type ExportEvent = {
  t: number
  type: string
  screen?: string
  topic?: number
  itemId?: string
  data?: Record<string, unknown>
  at?: unknown
}

export type ScreenVisit = { screen: string; start: number; end: number }

/** Pair screen_enter with screen_exit; if exit is missing, end at the next event's t (or start if last). */
export function screenVisits(events: ExportEvent[]): ScreenVisit[] {
  const sorted = [...events].sort((a, b) => a.t - b.t)
  const visits: ScreenVisit[] = []
  const open = new Map<string, number>()

  for (let i = 0; i < sorted.length; i++) {
    const event = sorted[i]
    if (event.type === 'screen_enter' && event.screen) {
      open.set(event.screen, event.t)
    } else if (event.type === 'screen_exit' && event.screen) {
      const start = open.get(event.screen)
      if (start !== undefined) {
        visits.push({ screen: event.screen, start, end: Math.max(start, event.t) })
        open.delete(event.screen)
      }
    }
  }

  // Unclosed enters: end at the next event after enter, else stay at enter t.
  for (const [screen, start] of open) {
    const next = sorted.find(event => event.t > start)
    visits.push({ screen, start, end: next ? next.t : start })
  }

  return visits
}

export type Interval = { start: number; end: number }

/** Hidden intervals from visibility events (data.state hidden → visible). */
export function hiddenIntervals(events: ExportEvent[]): Interval[] {
  const sorted = [...events].sort((a, b) => a.t - b.t)
  const intervals: Interval[] = []
  let hiddenAt: number | null = null

  for (const event of sorted) {
    if (event.type !== 'visibility') continue
    const state = event.data?.state
    if (state === 'hidden' && hiddenAt == null) hiddenAt = event.t
    if (state === 'visible' && hiddenAt != null) {
      intervals.push({ start: hiddenAt, end: Math.max(hiddenAt, event.t) })
      hiddenAt = null
    }
  }
  if (hiddenAt != null) {
    const last = sorted.at(-1)?.t ?? hiddenAt
    intervals.push({ start: hiddenAt, end: Math.max(hiddenAt, last) })
  }
  return intervals
}

/** Idle intervals from idle_start → idle_end. */
export function idleIntervals(events: ExportEvent[]): Interval[] {
  const sorted = [...events].sort((a, b) => a.t - b.t)
  const intervals: Interval[] = []
  let idleAt: number | null = null

  for (const event of sorted) {
    if (event.type === 'idle_start' && idleAt == null) idleAt = event.t
    if (event.type === 'idle_end' && idleAt != null) {
      intervals.push({ start: idleAt, end: Math.max(idleAt, event.t) })
      idleAt = null
    }
  }
  if (idleAt != null) {
    const last = sorted.at(-1)?.t ?? idleAt
    intervals.push({ start: idleAt, end: Math.max(idleAt, last) })
  }
  return intervals
}

export function overlapMs(a: Interval, b: Interval) {
  const start = Math.max(a.start, b.start)
  const end = Math.min(a.end, b.end)
  return Math.max(0, end - start)
}

export function totalMs(intervals: Interval[]) {
  return intervals.reduce((sum, interval) => sum + Math.max(0, interval.end - interval.start), 0)
}

/** Dwell on matching screens in ms, optionally subtracting overlapping hidden time. */
export function dwellMs(visits: ScreenVisit[], screens: string[] | ((screen: string) => boolean), hidden: Interval[] = []) {
  const match = typeof screens === 'function' ? screens : (screen: string) => screens.includes(screen)
  let total = 0
  for (const visit of visits) {
    if (!match(visit.screen)) continue
    const raw = Math.max(0, visit.end - visit.start)
    const hiddenOverlap = hidden.reduce((sum, interval) => sum + overlapMs(visit, interval), 0)
    total += Math.max(0, raw - hiddenOverlap)
  }
  return total
}

export function isReadScreen(screen: string): screen is `read-${1 | 2 | 3}` {
  return /^read-[123]$/.test(screen)
}

export function isLessonScreen(screen: string) {
  return /^(read|quiz|results)-[123]$/.test(screen)
}

export function readTopicSeconds(visits: ScreenVisit[], topic: 1 | 2 | 3, hidden: Interval[]) {
  return dwellMs(visits, [`read-${topic}`], hidden) / 1000
}

export function lessonSeconds(visits: ScreenVisit[], hidden: Interval[]) {
  return dwellMs(visits, isLessonScreen, hidden) / 1000
}

export function goalsScreenSeconds(visits: ScreenVisit[], hidden: Interval[] = []) {
  return dwellMs(visits, ['goals'], hidden) / 1000
}
