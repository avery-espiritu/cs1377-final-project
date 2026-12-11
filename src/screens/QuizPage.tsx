import { useCallback, useEffect, useRef, useState } from 'react'
import { LETTERS } from '../components/AnswerOption.tsx'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { Feedback } from '../components/Feedback.tsx'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { useGame } from '../game/useGame.ts'
import { logEvent } from '../study/log.ts'
import { currentAttempt, lessonScreen, topicAnswers } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import { MAX_QUIZ_ATTEMPTS } from '../study/types.ts'
import type { TopicNumber } from '../study/types.ts'
import { useQuestionTimer } from '../study/useQuestionTimer.ts'
import { useFocusOnChange } from './useFocusOnChange.ts'

function CountdownBar({
  seconds,
  paused,
  questionId,
  onTick,
  onExpire,
}: {
  seconds: number
  paused: boolean
  questionId: string
  onTick: (left: number) => void
  onExpire: () => void
}) {
  const [left, setLeft] = useState(seconds)
  const expired = useRef(false)

  useEffect(() => {
    setLeft(seconds)
    onTick(seconds)
    expired.current = false
  }, [questionId, seconds, onTick])

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      setLeft(value => {
        const next = Math.max(0, value - 1)
        onTick(next)
        return next
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [paused, questionId, onTick])

  useEffect(() => {
    if (left === 0 && !expired.current && !paused) {
      expired.current = true
      onExpire()
    }
  }, [left, paused, onExpire])

  const urgent = left <= 5
  const pad = left < 10 ? `0${left}` : String(left)

  return (
    <div className="my-3 flex items-center gap-3.5 rounded-xl bg-timed-card px-4 py-3.5">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-timed-ink" strokeWidth="2" aria-hidden>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2 2M9 2h6" />
      </svg>
      <div className="h-2.5 flex-1 rounded-full bg-timed-track">
        <div className={`h-2.5 rounded-full ${urgent ? 'bg-incorrect' : 'bg-timed-bar'}`} style={{ width: `${Math.round((100 * left) / seconds)}%` }} />
      </div>
      <span className="min-w-[52px] text-right font-serif text-[22px] font-bold tabular-nums text-timed-ink">0:{pad}</span>
    </div>
  )
}

export function QuizPage({ topic }: { topic: TopicNumber }) {
  const { state, answerLesson, goTo, setGame } = useStudy()
  const game = useGame()
  const quiz = QUIZ[topic - 1]
  const attempt = currentAttempt(state, topic)
  const answers = topicAnswers(state, topic)
  const [reviewing, setReviewing] = useState<{ index: number; badge?: string } | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const index = reviewing?.index ?? answers.length
  const question = quiz[index]
  const elapsed = useQuestionTimer(question?.id ?? 'finished')
  const ref = useFocusOnChange<HTMLDivElement>(index)
  const actionRef = useRef<HTMLButtonElement>(null)
  const timeLeftRef = useRef(game.questionTimer?.seconds ?? 0)
  const selectedRef = useRef(selected)
  const reviewingRef = useRef(reviewing)
  selectedRef.current = selected
  reviewingRef.current = reviewing

  const onTick = useRef((left: number) => {
    timeLeftRef.current = left
  }).current

  useEffect(() => {
    if (reviewing) actionRef.current?.focus()
  }, [reviewing])

  const timerSeconds = game.questionTimer?.seconds

  const record = useCallback(
    (choice: number | null) => {
      if (!question || reviewingRef.current) return
      const ms = elapsed()
      const skipped = choice === null
      const left = timerSeconds !== undefined ? timeLeftRef.current : undefined
      const outcome = game.onAnswer(
        { topic, itemId: question.id, correct: !skipped && choice === question.correct, skipped, ms, timeLeft: left },
        state,
      )
      if (outcome?.game) setGame(outcome.game)
      for (const event of outcome?.events ?? []) {
        logEvent(event.type, { screen: state.screen, topic: event.topic ?? topic, itemId: event.itemId ?? question.id, data: event.data })
      }
      answerLesson({ topic, itemId: question.id, choice, ms, timeLeft: left })
      setReviewing({ index, badge: outcome?.badge })
    },
    [answerLesson, elapsed, game, index, question, setGame, state, timerSeconds, topic],
  )

  const recordRef = useRef(record)
  recordRef.current = record

  const onExpire = useCallback(() => {
    if (!question || reviewingRef.current) return
    logEvent('timer_expire', { screen: state.screen, topic, itemId: question.id })
    // Check the selected option, or reveal the answer if none was chosen.
    recordRef.current(selectedRef.current)
  }, [question, state.screen, topic])

  if (!question) return null
  const result = reviewing ? answers[reviewing.index] : undefined
  const last = index === quiz.length - 1

  const advance = () => {
    if (last) return goTo(lessonScreen('results', topic))
    setReviewing(null)
    setSelected(null)
  }

  return (
    <Card width="full">
      <div ref={ref}>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
          <Eyebrow>
            Topic {topic} of {TOPICS.length} | Quiz | Attempt {attempt} of {MAX_QUIZ_ATTEMPTS}
          </Eyebrow>
          <span className="text-sm text-muted">
            Question {index + 1} of {quiz.length}
          </span>
        </div>
        {attempt > 1 && game.retakeNote && (
          <p className="m-0 mb-3 rounded-xl bg-surface px-4 py-3 text-sm text-ink-secondary" role="status">
            {game.retakeNote}
          </p>
        )}
        {timerSeconds !== undefined && (
          <CountdownBar seconds={timerSeconds} paused={!!result} questionId={question.id} onTick={onTick} onExpire={onExpire} />
        )}
        <QuestionCard key={question.id} question={question.question} options={question.options} selected={result ? result.choice : selected} onSelect={setSelected} correct={question.correct} revealed={!!result} headingLevel="h1" />
        <div role="status" className="mt-5 empty:mt-0">
          {result && (
            <Feedback
              kind={result.skipped ? 'skipped' : result.correct ? 'correct' : 'incorrect'}
              answer={result.correct ? undefined : `${LETTERS[question.correct]}: ${question.options[question.correct]}`}
              explanation={question.explanation}
              badge={reviewing?.badge && <span className={game.badgeClassName ?? 'rounded-full bg-chip px-3 py-1 text-sm font-bold text-ink'}>{reviewing.badge}</span>}
            />
          )}
        </div>
        <div className="sticky bottom-0 z-20 -mx-6 -mb-6 mt-[18px] flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-card-border bg-white/95 px-6 py-3.5 backdrop-blur-sm sm:static sm:mx-0 sm:mb-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <span>
            {!result && (
              <Button variant="secondary" onClick={() => record(null)}>
                I don't know, skip
              </Button>
            )}
          </span>
          {result ? (
            <Button ref={actionRef} onClick={advance}>
              {last ? 'See results' : 'Next question'}
            </Button>
          ) : (
            <Button disabled={selected === null} onClick={() => selected !== null && record(selected)}>
              Check answer
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
