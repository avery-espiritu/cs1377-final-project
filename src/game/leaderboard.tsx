import { useState } from 'react'
import { LEADERBOARD_SURVEY } from '../content/survey.ts'
import { currentAttempt } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { StudyState } from '../study/types.ts'
import { GameBrief } from './GameBrief.tsx'
import type { AnswerOutcome, AnswerResult, GameLayer } from './types.ts'

export const LEADERBOARD_RETAKE_NOTE = 'Retakes don’t add points. Only your first try on each topic counts toward the leaderboard.'

/** Simulated learners; plus You = LEADERBOARD_SIZE rows. */
export const BOTS: [string, number][] = [
  ['Avery E.', 1100],
  ['Madison O.', 1000],
  ['Will C.', 900],
  ['Josiah C.', 800],
  ['Christine P.', 600],
  ['Eric H.', 500],
  ['Amanda G.', 300],
]

export const LEADERBOARD_SIZE = BOTS.length + 1

export type LeaderboardRow = { name: string; pts: number; you: boolean }

export function pointsFromState(state: StudyState) {
  return state.lessonAnswers.filter(answer => answer.correct && answer.attempt === 1).length * 100
}

export function rankOf(state: StudyState) {
  const pts = pointsFromState(state)
  const rows: LeaderboardRow[] = BOTS.map(([name, botPts]) => ({ name, pts: botPts, you: false })).concat([{ name: 'You', pts, you: true }])
  rows.sort((a, b) => b.pts - a.pts || (a.you ? -1 : 1))
  return { rows, rank: rows.findIndex(row => row.you) + 1, pts }
}

/** Applies a hypothetical next answer for badge/rank math before the reducer records it. */
export function stateAfterAnswer(before: StudyState, result: AnswerResult): StudyState {
  return {
    ...before,
    lessonAnswers: [
      ...before.lessonAnswers,
      {
        topic: result.topic,
        attempt: currentAttempt(before, result.topic),
        itemId: result.itemId,
        choice: result.skipped ? null : 0,
        correct: result.correct,
        skipped: result.skipped,
        ms: result.ms,
      },
    ],
  }
}

export function leaderboardOnAnswer(result: AnswerResult, before: StudyState): AnswerOutcome {
  const attempt = currentAttempt(before, result.topic)
  const after = stateAfterAnswer(before, result)
  const from = rankOf(before)
  const to = rankOf(after)
  const events =
    attempt === 1 && from.rank !== to.rank
      ? [{ type: 'rank_change', topic: result.topic, itemId: result.itemId, data: { from: from.rank, to: to.rank } }]
      : undefined

  let badge: string | undefined
  if (attempt > 1) {
    badge = result.correct ? 'Correct | no points on retake' : result.skipped ? 'Skipped | no points on retake' : 'No points on retake'
  } else if (result.correct) {
    badge = '+100 pts'
    if (to.rank < from.rank) badge += ` | up to #${to.rank}`
  }

  return { badge, game: { points: to.pts, rank: to.rank }, events }
}

function HeaderChip() {
  const { state } = useStudy()
  const { pts, rank } = rankOf(state)
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1.5 rounded-full bg-leaderboard-chip px-3 py-1.5 text-sm font-semibold text-leaderboard-ink">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />
        </svg>
        {pts} pts
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-leaderboard-chip px-3 py-1.5 text-sm font-semibold text-leaderboard-ink">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M5 20V12M12 20V5M19 20v-6" />
        </svg>
        Rank #{rank} of {LEADERBOARD_SIZE}
      </div>
    </div>
  )
}

/**
 * Phone view: two places above you, you, and one place below (when someone is below).
 * Ranks are 1-based positions in the full board.
 */
export function nearbyRows(rows: LeaderboardRow[]) {
  const index = rows.findIndex(row => row.you)
  const start = Math.max(0, index - 2)
  const end = Math.min(rows.length, index + 2)
  return rows.slice(start, end).map((row, offset) => ({ row, rank: start + offset + 1 }))
}

function LeaderRow({ row, rank }: { row: LeaderboardRow; rank: number }) {
  return (
    <li className={`flex gap-2 rounded-lg px-2.5 py-2 text-sm ${row.you ? 'bg-leaderboard-you font-semibold text-white' : 'bg-white text-ink'}`}>
      <span className="w-7 shrink-0">#{rank}</span>
      <span className="min-w-0 flex-1 truncate">{row.name}</span>
      <span className="shrink-0">{row.pts}</span>
    </li>
  )
}

function Sidebar() {
  const { state } = useStudy()
  const { rows } = rankOf(state)
  const [expanded, setExpanded] = useState(false)
  const mobileRows = expanded ? rows.map((row, index) => ({ row, rank: index + 1 })) : nearbyRows(rows)

  return (
    <div className="rounded-2xl border border-leaderboard-card-border bg-leaderboard-card p-[18px]">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-bold text-leaderboard-ink">Current Leaderboard</span>
      </div>
      <p className="m-0 mb-3 text-[13px] text-leaderboard-body">100 points for each quiz question you get right on your first try. Retakes don’t add points.</p>
      {/* Desktop: full board. */}
      <ol className="m-0 hidden list-none flex-col gap-1 p-0 tabular-nums md:flex">
        {rows.map((row, index) => (
          <LeaderRow key={row.name} row={row} rank={index + 1} />
        ))}
      </ol>
      {/* Phone: nearby rows by default, expandable to the full board. */}
      <ol aria-label="Your place on the leaderboard" className="m-0 flex list-none flex-col gap-1 p-0 tabular-nums md:hidden">
        {mobileRows.map(({ row, rank }) => (
          <LeaderRow key={row.name} row={row} rank={rank} />
        ))}
      </ol>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(open => !open)}
        className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-leaderboard-card-border bg-white/80 text-xs font-semibold text-leaderboard-ink md:hidden"
      >
        {expanded ? 'Show less ▴' : `Show full leaderboard (${rows.length}) ▾`}
      </button>
    </div>
  )
}

function TopicSummary() {
  const { state } = useStudy()
  const { pts, rank } = rankOf(state)
  return (
    <p className="m-0 mb-1 rounded-xl bg-leaderboard-chip px-4 py-3.5 font-semibold text-leaderboard-ink">
      You have {pts} points and you’re ranked #{rank} of {LEADERBOARD_SIZE} learners.
    </p>
  )
}

function BriefScreen() {
  return (
    <GameBrief
      title="Leaderboard Condition"
      lead="During this lesson you’ll earn points and see how you rank against other learners. Your goal is to finish as high on the board as you can."
      panelClassName="border-leaderboard-card-border bg-leaderboard-card text-leaderboard-body"
      bulletClassName="bg-leaderboard-you"
      points={[
        'Earn 100 points for each quiz question you get right on your first try.',
        'Retakes don’t add points. Only your first attempt on each topic counts.',
        'Your rank updates as you go. You’ll see the full board in the sidebar while you study.',
        'Aim high: more correct first-try answers means a better rank.',
      ]}
    />
  )
}

export const leaderboard: GameLayer = {
  HeaderChip,
  Sidebar,
  onAnswer: leaderboardOnAnswer,
  extraScreens: [{ id: 'brief-leaderboard', after: 'guess', Component: BriefScreen }],
  TopicSummary,
  debrief:
    'About this study: some people saw a leaderboard during the lesson. The other learners on it were simulated, not real people. We compared how different lesson designs affect learning.',
  badgeClassName: 'rounded-full bg-leaderboard-badge px-3 py-1 text-sm font-bold text-leaderboard-ink',
  retakeNote: LEADERBOARD_RETAKE_NOTE,
  surveyItems: LEADERBOARD_SURVEY,
}
