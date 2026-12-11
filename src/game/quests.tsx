import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { GOALS } from '../content/goals.ts'
import { QUIZ } from '../content/lessonQuiz.ts'
import { QUESTS_SURVEY } from '../content/survey.ts'
import { logEvent } from '../study/log.ts'
import { answersForAttempt, completedAttemptCount, currentAttempt, isTopicComplete } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { ScreenId, StudyState, TopicNumber } from '../study/types.ts'
import { TOPIC_NUMBERS } from '../study/types.ts'
import type { AnswerOutcome, AnswerResult, GameLayer } from './types.ts'

/** Max goals a participant can select. */
export const MAX_CHOSEN_GOALS = 3

export type QuestsGame = {
  chosen: string[]
  earned: string[]
  /** Screen to return to after editing goals mid-lesson. */
  returnScreen?: ScreenId
}

function asQuestsGame(game: Record<string, unknown>): QuestsGame {
  const chosen = Array.isArray(game.chosen)
    ? game.chosen.filter((id): id is string => typeof id === 'string').slice(0, MAX_CHOSEN_GOALS)
    : []
  const earned = Array.isArray(game.earned) ? game.earned.filter((id): id is string => typeof id === 'string') : []
  const returnScreen = typeof game.returnScreen === 'string' ? (game.returnScreen as ScreenId) : undefined
  return { chosen, earned, returnScreen }
}

/** Firestore-safe game payload (no undefined keys). */
function questsPayload({ chosen, earned, returnScreen }: QuestsGame): Record<string, unknown> {
  const payload: Record<string, unknown> = { chosen, earned }
  if (returnScreen) payload.returnScreen = returnScreen
  return payload
}

function sameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((id, index) => id === b[index])
}

export function bestStreak(state: StudyState) {
  let streak = 0
  let best = 0
  for (const answer of state.lessonAnswers) {
    if (answer.correct) {
      streak += 1
      best = Math.max(best, streak)
    } else {
      streak = 0
    }
  }
  return best
}

function topicAllCorrect(state: StudyState, topic: TopicNumber) {
  const attempt = completedAttemptCount(state, topic)
  if (attempt < 1) return false
  const answers = answersForAttempt(state, topic, attempt)
  return answers.length >= QUIZ[topic - 1].length && answers.every(answer => answer.correct)
}

function attemptScore(state: StudyState, topic: TopicNumber, attempt: number) {
  return answersForAttempt(state, topic, attempt).filter(answer => answer.correct).length
}

/** True when any completed retake scores higher than the attempt before it. */
export function improvedOnRetake(state: StudyState) {
  for (const topic of TOPIC_NUMBERS) {
    const attempts = completedAttemptCount(state, topic)
    for (let attempt = 2; attempt <= attempts; attempt++) {
      if (attemptScore(state, topic, attempt) > attemptScore(state, topic, attempt - 1)) return true
    }
  }
  return false
}

export function goalMet(id: string, state: StudyState) {
  if (id === 'finish') return TOPIC_NUMBERS.every(topic => isTopicComplete(state, topic))
  if (id === 'reread') return state.rereads.length > 0
  if (id === 'perfect_one') return TOPIC_NUMBERS.some(topic => topicAllCorrect(state, topic))
  if (id === 'improve_retake') return improvedOnRetake(state)
  if (id === 'streak') return bestStreak(state) >= 5
  if (id === 'perfect_all') return TOPIC_NUMBERS.every(topic => topicAllCorrect(state, topic))
  return false
}

export function earnedGoals(state: StudyState, chosen: string[]) {
  return GOALS.filter(goal => chosen.includes(goal.id) && goalMet(goal.id, state))
}

/** Append one synthetic answer so goal checks see the outcome before the reducer runs. */
export function withHypotheticalAnswer(before: StudyState, result: AnswerResult): StudyState {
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

export function questsOnAnswer(result: AnswerResult, before: StudyState): AnswerOutcome {
  const quests = asQuestsGame(before.game)
  const after = withHypotheticalAnswer(before, result)
  const beforeEarned = earnedGoals(before, quests.chosen).map(goal => goal.id)
  const afterEarned = earnedGoals(after, quests.chosen)
  const newly = afterEarned.filter(goal => !beforeEarned.includes(goal.id))
  const earned = afterEarned.map(goal => goal.id)
  const badge = newly[0] ? `Badge earned: ${newly[0].badge}` : undefined
  const events = newly.map(goal => ({ type: 'badge', topic: result.topic, itemId: result.itemId, data: { goalId: goal.id } }))
  return { badge, game: questsPayload({ ...quests, chosen: quests.chosen, earned }), events: events.length ? events : undefined }
}

function HeaderChip() {
  const { state } = useStudy()
  const { chosen, earned } = asQuestsGame(state.game)
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-quests-chip px-3 py-1.5 text-sm font-semibold text-quests-ink">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <circle cx="12" cy="9" r="6" />
        <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
      </svg>
      {earned.length} of {chosen.length} badges
    </div>
  )
}

function Sidebar() {
  const { state, goTo, setGame } = useStudy()
  const quests = asQuestsGame(state.game)
  const chosenGoals = GOALS.filter(goal => quests.chosen.includes(goal.id))

  useEffect(() => {
    const current = asQuestsGame(state.game)
    const earned = earnedGoals(state, current.chosen).map(goal => goal.id)
    if (sameIds(earned, current.earned)) return
    const newly = earned.filter(id => !current.earned.includes(id))
    setGame(questsPayload({ ...current, earned }))
    for (const goalId of newly) logEvent('badge', { screen: state.screen, data: { goalId } })
  }, [state.lessonAnswers, state.rereads, state.screen, state.game, setGame])

  return (
    <div className="rounded-2xl border border-quests-card-border bg-quests-card p-[18px]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="font-bold text-quests-ink">Your goals</span>
        <button
          type="button"
          className="min-h-11 bg-transparent text-sm font-semibold text-quests-ink underline md:min-h-8"
          onClick={() => {
            setGame(questsPayload({ ...quests, returnScreen: state.screen }))
            goTo('goals')
          }}
        >
          Change
        </button>
      </div>
      {chosenGoals.length === 0 ? (
        <p className="m-0 text-sm text-quests-body">No goals chosen yet. Tap Change to pick up to {MAX_CHOSEN_GOALS}.</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {chosenGoals.map(goal => {
            const met = quests.earned.includes(goal.id) || goalMet(goal.id, state)
            return (
              <div key={goal.id} className="flex gap-2.5 text-sm">
                <span
                  aria-hidden
                  className={`flex size-[34px] flex-none items-center justify-center rounded-full ${met ? 'bg-quests-accent text-white' : 'border-[1.5px] border-dashed border-quests-medal-dash bg-white text-quests-medal-idle'}`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="9" r="6" />
                    <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
                  </svg>
                </span>
                <div>
                  <div className="font-semibold text-ink">{goal.name}</div>
                  <div className="text-quests-body">{met ? `Earned: ${goal.badge}` : goal.desc}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function TopicSummary() {
  const { state } = useStudy()
  const quests = asQuestsGame(state.game)
  const earned = earnedGoals(state, quests.chosen)
  return (
    <p className="m-0 mb-1 rounded-xl bg-quests-chip px-4 py-3.5 font-semibold text-quests-ink">
      {earned.length ? `Badges so far: ${earned.map(goal => goal.badge).join(', ')}.` : 'No badges yet. Your goals are in the sidebar.'}
    </p>
  )
}

function GoalsScreen() {
  const { state, setGame, goTo, next } = useStudy()
  const quests = asQuestsGame(state.game)
  const [chosen, setChosen] = useState(() => new Set(quests.chosen))
  const started = useRef(performance.now())

  useEffect(() => {
    started.current = performance.now()
  }, [])

  const toggle = (id: string) => {
    setChosen(prev => {
      const nextChosen = new Set(prev)
      if (nextChosen.has(id)) nextChosen.delete(id)
      else if (nextChosen.size < MAX_CHOSEN_GOALS) nextChosen.add(id)
      return nextChosen
    })
  }

  const finish = () => {
    if (chosen.size !== MAX_CHOSEN_GOALS) return
    const list = GOALS.map(goal => goal.id).filter(id => chosen.has(id)).slice(0, MAX_CHOSEN_GOALS)
    const earned = earnedGoals(state, list).map(goal => goal.id)
    const returnScreen = quests.returnScreen
    setGame(questsPayload({ chosen: list, earned }))
    logEvent('goal_change', { screen: 'goals', data: { chosen: list, ms: Math.round(performance.now() - started.current) } })
    if (returnScreen) goTo(returnScreen)
    else next()
  }

  const count = chosen.size
  const atLimit = count >= MAX_CHOSEN_GOALS

  return (
    <Card width="full" padding="lg">
      <Eyebrow>Before you start</Eyebrow>
      <h1 className="m-0 mb-2 font-serif text-[30px] font-bold">Choose your goals</h1>
      <p className="m-0 mb-4 text-ink-secondary">
        Pick {MAX_CHOSEN_GOALS} goals to work toward while you read and take the quizzes. When you complete a chosen goal, you earn its badge.
      </p>
      <ul className="m-0 mb-5 list-none rounded-2xl border border-quests-card-border bg-quests-card p-5 text-quests-body">
        <li className="relative m-0 mb-3 pl-6 text-[15px] leading-snug">
          <span aria-hidden className="absolute top-1.5 left-0 size-2 rounded-full bg-quests-accent" />
          Choose {MAX_CHOSEN_GOALS} goals to continue. You can change them later from the sidebar.
        </li>
        <li className="relative m-0 mb-3 pl-6 text-[15px] leading-snug">
          <span aria-hidden className="absolute top-1.5 left-0 size-2 rounded-full bg-quests-accent" />
          Badges only unlock for goals you selected - meeting a goal you didn't pick doesn't award it.
        </li>
        <li className="relative m-0 pl-6 text-[15px] leading-snug">
          <span aria-hidden className="absolute top-1.5 left-0 size-2 rounded-full bg-quests-accent" />
          Track progress in the sidebar as you move through the three topics.
        </li>
      </ul>
      <p className="m-0 mb-6 text-sm font-semibold text-quests-ink" aria-live="polite">
        {count} of {MAX_CHOSEN_GOALS} selected
        {atLimit ? ' | deselect one to pick a different goal' : ` | pick ${MAX_CHOSEN_GOALS - count} more to continue`}
      </p>
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {GOALS.map(goal => {
          const on = chosen.has(goal.id)
          const lockedOut = atLimit && !on
          return (
            <button
              key={goal.id}
              type="button"
              aria-pressed={on}
              disabled={lockedOut}
              onClick={() => toggle(goal.id)}
              className={`flex min-h-12 items-start gap-3.5 rounded-xl p-4 text-left font-inherit text-ink disabled:cursor-not-allowed disabled:opacity-55 ${on ? 'border-2 border-quests-accent bg-quests-chip' : 'border-2 border-line bg-white'}`}
            >
              <span aria-hidden className={`flex size-10 flex-none items-center justify-center rounded-full ${on ? 'bg-quests-accent text-white' : 'bg-quests-medal text-quests-body'}`}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="9" r="6" />
                  <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
                </svg>
              </span>
              <span>
                <span className="block font-semibold">{goal.name}</span>
                <span className="mt-0.5 block text-sm capitalize text-ink-secondary">{goal.difficulty}</span>
                <span className="mt-1 block text-[13px] font-semibold text-quests-ink">Badge: {goal.badge}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="flex justify-end">
        <Button disabled={count !== MAX_CHOSEN_GOALS} onClick={finish} className="w-full sm:w-auto">
          {quests.returnScreen ? 'Back to the lesson' : 'Start the lesson'}
        </Button>
      </div>
    </Card>
  )
}

export const quests: GameLayer = {
  HeaderChip,
  Sidebar,
  onAnswer: questsOnAnswer,
  extraScreens: [{ id: 'goals', after: 'guess', Component: GoalsScreen }],
  TopicSummary,
  badgeClassName: 'rounded-full bg-quests-badge px-3 py-1 text-sm font-bold text-quests-ink',
  surveyItems: QUESTS_SURVEY,
}
