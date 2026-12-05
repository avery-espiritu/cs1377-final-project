import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { TEST } from '../content/test.ts'
import { nextTestItem } from '../study/reducer.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import { useQuestionTimer } from '../study/useQuestionTimer.ts'
import { useFocusOnChange } from './useFocusOnChange.ts'

type TestQuestionProps = {
  phase: 'pre' | 'post'
  eyebrow: string
  hint: string
  lastLabel: string
}

/** One pre-quiz or final-quiz item per screen. No feedback, no skipping, no going back. */
export function TestQuestion({ phase, eyebrow, hint, lastLabel }: TestQuestionProps) {
  const { state, answerTest, next } = useStudy()
  const item = nextTestItem(state, phase)
  const [selected, setSelected] = useState<number | null>(null)
  const elapsed = useQuestionTimer(item?.id ?? 'finished')
  const ref = useFocusOnChange<HTMLDivElement>(item?.id)

  if (!item) return null
  const number = state[phase].length + 1
  const last = number === TEST.length

  const submit = () => {
    if (selected === null) return
    answerTest(phase, { itemId: item.id, choice: selected, ms: elapsed() })
    setSelected(null)
    if (last) next()
  }

  return (
    <Card>
      <div ref={ref}>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
          <Eyebrow>{eyebrow}</Eyebrow>
          <span className="text-sm text-muted">
            Question {number} of {TEST.length}
          </span>
        </div>
        <div className="mb-6">
          <ProgressBar value={number / TEST.length} size="sm" ariaLabel={`Question ${number} of ${TEST.length}`} />
        </div>
        <QuestionCard key={item.id} question={item.question} options={item.options} selected={selected} onSelect={setSelected} hint={hint} size="lg" headingLevel="h1" />
        <div className="mt-7 flex justify-end">
          <Button disabled={selected === null} onClick={submit}>
            {last ? lastLabel : 'Next question'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
