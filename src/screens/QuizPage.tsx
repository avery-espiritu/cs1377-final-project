import { useEffect, useRef, useState } from 'react'
import { LETTERS } from '../components/AnswerOption.tsx'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { Feedback } from '../components/Feedback.tsx'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { useGame } from '../game/useGame.ts'
import { currentAttempt, lessonScreen, topicAnswers } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import { MAX_QUIZ_ATTEMPTS } from '../study/types.ts'
import type { TopicNumber } from '../study/types.ts'
import { useQuestionTimer } from '../study/useQuestionTimer.ts'
import { useFocusOnChange } from './useFocusOnChange.ts'

export function QuizPage({ topic }: { topic: TopicNumber }) {
  const { state, answerLesson, goTo } = useStudy()
  const game = useGame()
  const quiz = QUIZ[topic - 1]
  const attempt = currentAttempt(state, topic)
  const answers = topicAnswers(state, topic)
  /** Set after Check or Skip: the answered question stays on screen with its feedback until Next. */
  const [reviewing, setReviewing] = useState<{ index: number; badge?: string } | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const index = reviewing?.index ?? answers.length
  const question = quiz[index]
  const elapsed = useQuestionTimer(question?.id ?? 'finished')
  const ref = useFocusOnChange<HTMLDivElement>(index)
  const actionRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (reviewing) actionRef.current?.focus()
  }, [reviewing])

  if (!question) return null
  const result = reviewing ? answers[reviewing.index] : undefined
  const last = index === quiz.length - 1

  const record = (choice: number | null) => {
    const ms = elapsed()
    const skipped = choice === null
    const badge = game.onAnswer({ topic, itemId: question.id, correct: !skipped && choice === question.correct, skipped, ms }, state)
    answerLesson({ topic, itemId: question.id, choice, ms })
    setReviewing({ index, badge })
  }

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
        <QuestionCard key={question.id} question={question.question} options={question.options} selected={result ? result.choice : selected} onSelect={setSelected} correct={question.correct} revealed={!!result} headingLevel="h1" />
        <div role="status" className="mt-5 empty:mt-0">
          {result && (
            <Feedback
              kind={result.skipped ? 'skipped' : result.correct ? 'correct' : 'incorrect'}
              answer={result.correct ? undefined : `${LETTERS[question.correct]}: ${question.options[question.correct]}`}
              explanation={question.explanation}
              badge={reviewing?.badge && <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-ink">{reviewing.badge}</span>}
            />
          )}
        </div>
        <div className="mt-[18px] flex flex-wrap justify-between gap-3">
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
