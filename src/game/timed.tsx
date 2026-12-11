import { useEffect, useRef, useState } from 'react'
import { TIMED_SURVEY } from '../content/survey.ts'
import { logEvent } from '../study/log.ts'
import { currentAttempt, isTopicComplete, lessonScreen } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { StudyState, TopicNumber } from '../study/types.ts'
import { GameBrief } from './GameBrief.tsx'
import type { AnswerOutcome, AnswerResult, GameLayer } from './types.ts'

export const TIMED_RETAKE_NOTE = 'Retakes don’t add to your score. Only your first try earns points and speed bonuses.'

/** Per-question countdown on lesson quizzes. */
export const TIME_SECONDS = 10

/** Reading-time budgets: topic 1 is longer; topics 2–3 are shorter. */
export const READING_SECONDS: Record<TopicNumber, number> = {
  1: 4 * 60,
  2: 3 * 60,
  3: 3 * 60,
}

export type TimedGame = {
  score: number
  bestBonus: number
  /** Epoch ms when the reading timer for each topic hits zero. */
  readingDeadline?: Partial<Record<string, number>>
  /** Topics that already logged reading_timer_expire. */
  readingExpired?: string[]
}

function asTimedGame(game: Record<string, unknown>): TimedGame {
  const readingDeadline =
    game.readingDeadline && typeof game.readingDeadline === 'object' ? (game.readingDeadline as TimedGame['readingDeadline']) : undefined
  const readingExpired = Array.isArray(game.readingExpired) ? game.readingExpired.filter((id): id is string => typeof id === 'string') : undefined
  return {
    score: typeof game.score === 'number' ? game.score : 0,
    bestBonus: typeof game.bestBonus === 'number' ? game.bestBonus : 0,
    readingDeadline,
    readingExpired,
  }
}

/** Firestore-safe game payload (no undefined keys). */
function timedPayload(game: TimedGame): Record<string, unknown> {
  const payload: Record<string, unknown> = { score: game.score, bestBonus: game.bestBonus }
  if (game.readingDeadline) payload.readingDeadline = game.readingDeadline
  if (game.readingExpired) payload.readingExpired = game.readingExpired
  return payload
}

export function speedBonus(timeLeft: number) {
  return Math.max(0, timeLeft) * 5
}

export function timedOnAnswer(result: AnswerResult, before: StudyState): AnswerOutcome {
  const prev = asTimedGame(before.game)
  const attempt = currentAttempt(before, result.topic)
  if (attempt > 1) {
    const badge = result.correct ? 'Correct | no score on retake' : 'No score on retake'
    return { badge, game: timedPayload(prev) }
  }

  const timeLeft = result.timeLeft ?? 0
  const bonus = result.correct ? speedBonus(timeLeft) : 0
  const gained = result.correct ? 100 + bonus : 0
  const score = prev.score + gained
  const bestBonus = Math.max(prev.bestBonus, bonus)

  let badge: string | undefined
  if (result.correct) badge = `+100 | speed bonus +${bonus}`
  else if (timeLeft === 0) badge = 'Time’s up | +0'
  else badge = '+0'

  return {
    badge,
    game: timedPayload({ ...prev, score, bestBonus }),
  }
}

function formatClock(totalSeconds: number) {
  const s = Math.max(0, totalSeconds)
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r < 10 ? `0${r}` : r}`
}

function HeaderChip() {
  const { state } = useStudy()
  const { score } = asTimedGame(state.game)
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-timed-chip px-3 py-1.5 text-sm font-semibold text-timed-ink">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2 2M9 2h6" />
      </svg>
      Score {score}
    </div>
  )
}

function Sidebar() {
  const { state } = useStudy()
  const { score, bestBonus } = asTimedGame(state.game)
  return (
    <div className="rounded-2xl border border-timed-card-border bg-timed-card p-[18px]">
      <div className="mb-1 font-bold text-timed-ink">Beat the clock</div>
      <p className="m-0 mb-3 text-sm text-timed-body">
        Each reading has a time limit (4 minutes for topic 1, 3 minutes for topics 2 and 3). Each quiz question has a {TIME_SECONDS}-second countdown. A right answer on your first try earns 100 points, plus a speed bonus of 5 for every second left. Retakes don’t add to your score.
      </p>
      <div className="font-serif text-[32px] font-bold text-timed-ink">{score}</div>
      <div className="text-[13px] text-timed-body">points | best speed bonus {bestBonus}</div>
    </div>
  )
}

function TopicSummary() {
  const { state } = useStudy()
  const { score } = asTimedGame(state.game)
  return (
    <p className="m-0 mb-1 rounded-xl bg-timed-chip px-4 py-3.5 font-semibold text-timed-ink">
      Total score so far: {score} points, including speed bonuses.
    </p>
  )
}

/** Sticky reading countdown; continues across scrolls and resumes from a saved deadline. */
function ReadingTimer({ topic }: { topic: TopicNumber }) {
  const { state, setGame, goTo } = useStudy()
  const stateRef = useRef(state)
  stateRef.current = state
  const allotment = READING_SECONDS[topic]
  const key = String(topic)
  const skip = isTopicComplete(state, topic)
  const deadline = asTimedGame(state.game).readingDeadline?.[key]

  const [left, setLeft] = useState(() => {
    if (typeof deadline === 'number') return Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    return allotment
  })
  const advanced = useRef(false)

  useEffect(() => {
    advanced.current = false
  }, [topic])

  useEffect(() => {
    if (skip) return
    const current = asTimedGame(stateRef.current.game)
    if (typeof current.readingDeadline?.[key] === 'number') return
    const nextDeadline = Date.now() + allotment * 1000
    setGame(
      timedPayload({
        ...current,
        readingDeadline: { ...current.readingDeadline, [key]: nextDeadline },
      }),
    )
    setLeft(allotment)
  }, [topic, skip, allotment, key, setGame])

  useEffect(() => {
    if (skip || typeof deadline !== 'number') return
    const tick = () => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [skip, deadline])

  useEffect(() => {
    if (skip || left > 0 || advanced.current) return
    advanced.current = true
    const current = asTimedGame(stateRef.current.game)
    if (!current.readingExpired?.includes(key)) {
      setGame(timedPayload({ ...current, readingExpired: [...(current.readingExpired ?? []), key] }))
      logEvent('reading_timer_expire', { screen: stateRef.current.screen, topic, data: { seconds: allotment } })
    }
    goTo(lessonScreen('quiz', topic))
  }, [left, skip, key, allotment, setGame, goTo, topic])

  if (skip) return null

  const urgent = left <= 30
  const ratio = allotment > 0 ? left / allotment : 0

  return (
    <div className="sticky top-0 z-30 mb-4 rounded-xl border border-timed-card-border bg-timed-card/95 px-3.5 py-2.5 shadow-sm backdrop-blur-sm sm:px-4 sm:py-3">
      <div className="flex items-center gap-3">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="shrink-0 text-timed-ink" strokeWidth="2" aria-hidden>
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2 2M9 2h6" />
        </svg>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-timed-ink">Reading time</span>
            <span className={`font-serif text-xl font-bold tabular-nums ${urgent ? 'text-incorrect' : 'text-timed-ink'}`} aria-live="polite">
              {formatClock(left)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-timed-track">
            <div className={`h-2 rounded-full ${urgent ? 'bg-incorrect' : 'bg-timed-bar'}`} style={{ width: `${Math.round(100 * ratio)}%` }} />
          </div>
          <p className="m-0 mt-1.5 hidden text-[13px] text-timed-body sm:block">About {Math.round(allotment / 60)} minutes for this topic. When time’s up you’ll go to the quiz.</p>
        </div>
      </div>
    </div>
  )
}

function BriefScreen() {
  return (
    <GameBrief
      title="Timed Condition"
      lead="This lesson uses timers on both the readings and the quizzes. Your goal is to learn the material and score as many points as you can before time runs out."
      panelClassName="border-timed-card-border bg-timed-card text-timed-body"
      bulletClassName="bg-timed-bar"
      points={[
        <>
          Each reading has a time budget: <strong>4 minutes</strong> for section 1, and <strong>3 minutes</strong> for sections 2 and 3. When it hits zero, you move to that topic’s quiz.
        </>,
        <>
          Each quiz question has a <strong>{TIME_SECONDS}-second</strong> countdown. Answer before it ends when you can.
        </>,
        'A right answer on your first try earns 100 points, plus a speed bonus of 5 points for every second left.',
        'Retakes don’t add to your score. You’ll see your running total in the sidebar.',
      ]}
    />
  )
}

export const timed: GameLayer = {
  HeaderChip,
  Sidebar,
  onAnswer: timedOnAnswer,
  questionTimer: { seconds: TIME_SECONDS },
  ReadingTimer,
  extraScreens: [{ id: 'brief-timed', after: 'guess', Component: BriefScreen }],
  TopicSummary,
  badgeClassName: 'rounded-full bg-timed-badge px-3 py-1 text-sm font-bold text-timed-ink',
  retakeNote: TIMED_RETAKE_NOTE,
  surveyItems: TIMED_SURVEY,
}
