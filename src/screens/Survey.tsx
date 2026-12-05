import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { ChoiceButton } from '../components/ChoiceButton.tsx'
import { SURVEY } from '../content/survey.ts'
import { useStudy } from '../study/StudyProvider.tsx'

export function Survey() {
  const { submitSurvey, next } = useStudy()
  const [ratings, setRatings] = useState<(number | null)[]>(() => SURVEY.map(() => null))
  const [comment, setComment] = useState('')
  const complete = ratings.every(rating => rating !== null)

  return (
    <Card>
      <Eyebrow>Last step</Eyebrow>
      <h1 className="m-0 mb-2 font-serif text-[30px] font-bold">A few questions about your experience</h1>
      <p className="m-0 mb-6 text-muted">1 means strongly disagree, 5 means strongly agree.</p>
      <div className="mb-6 flex flex-col gap-5">
        {SURVEY.map((item, index) => (
          <fieldset key={item.id} className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 font-semibold">{item.text}</legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map(value => (
                <ChoiceButton key={value} square selected={ratings[index] === value} onClick={() => setRatings(ratings.map((rating, i) => (i === index ? value : rating)))}>
                  {value}
                </ChoiceButton>
              ))}
            </div>
          </fieldset>
        ))}
        <label className="flex flex-col gap-2 font-semibold">
          Anything else you'd like to tell us? (optional)
          <textarea rows={3} value={comment} onChange={event => setComment(event.target.value)} className="resize-y rounded-[10px] border-[1.5px] border-field bg-white p-3 font-normal" />
        </label>
      </div>
      <div className="flex justify-end">
        <Button
          disabled={!complete}
          onClick={() => {
            if (!complete) return
            submitSurvey({ ratings: ratings as number[], comment: comment.trim() })
            next()
          }}
        >
          Submit and finish
        </Button>
      </div>
    </Card>
  )
}
