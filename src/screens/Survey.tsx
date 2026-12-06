import { useId, useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { LikertScale } from '../components/LikertScale.tsx'
import { SHARED_SURVEY } from '../content/survey.ts'
import type { SurveyItem } from '../content/survey.ts'
import { useGame } from '../game/useGame.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import { useQuestionTimer } from '../study/useQuestionTimer.ts'
import { useFocusOnChange } from './useFocusOnChange.ts'

function ScaleQuestion({ item, value, onChange }: { item: SurveyItem; value: number | null; onChange: (value: number) => void }) {
  const labelId = useId()
  return (
    <div>
      <p id={labelId} className="m-0 mb-2 font-semibold">
        {item.text}
      </p>
      <LikertScale labelledBy={labelId} value={value} onChange={onChange} />
    </div>
  )
}

function scalesAnswered(items: SurveyItem[], answers: Record<string, number | string>) {
  return items.every(item => item.kind !== 'scale' || !item.required || typeof answers[item.id] === 'number')
}

export function Survey() {
  const { submitSurvey } = useStudy()
  const { surveyItems } = useGame()
  const [page, setPage] = useState<1 | 2>(1)
  const [answers, setAnswers] = useState<Record<string, number | string>>({})
  const elapsed = useQuestionTimer('survey')
  const ref = useFocusOnChange<HTMLDivElement>(page)
  const items = page === 1 ? SHARED_SURVEY : surveyItems
  const ready = scalesAnswered(items, answers)
  const set = (id: string, value: number | string) => setAnswers({ ...answers, [id]: value })

  return (
    <Card>
      <div ref={ref}>
        <Eyebrow>Last step | {page} of 2</Eyebrow>
        <h1 className="m-0 mb-6 font-serif text-[30px] font-bold">{page === 1 ? 'A few questions about your experience' : 'A few more questions about this lesson'}</h1>
        <div className="mb-6 flex flex-col gap-6">
          {items.map(item =>
            item.kind === 'scale' ? (
              <ScaleQuestion key={item.id} item={item} value={typeof answers[item.id] === 'number' ? (answers[item.id] as number) : null} onChange={value => set(item.id, value)} />
            ) : (
              <label key={item.id} className="flex flex-col gap-2 font-semibold">
                {item.text} {!item.required && '(optional)'}
                <textarea
                  rows={4}
                  value={(answers[item.id] as string | undefined) ?? ''}
                  onChange={event => set(item.id, event.target.value)}
                  className="resize-y rounded-[10px] border-[1.5px] border-field bg-white p-3 font-normal"
                />
              </label>
            ),
          )}
        </div>
        <div className="flex justify-end">
          {page === 1 ? (
            <Button disabled={!ready} onClick={() => ready && setPage(2)}>
              Continue
            </Button>
          ) : (
            <Button
              disabled={!ready}
              onClick={() => {
                if (!ready) return
                void submitSurvey({ answers, ms: elapsed() })
              }}
            >
              Submit and finish
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
