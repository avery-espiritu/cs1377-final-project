import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { ChoiceButton } from '../components/ChoiceButton.tsx'
import { TEST } from '../content/test.ts'
import { useStudy } from '../study/StudyProvider.tsx'

export function GuessCount() {
  const { setGuessCount, next } = useStudy()
  const [count, setCount] = useState<number | null>(null)

  return (
    <Card>
      <Eyebrow>Pre-Quiz</Eyebrow>
      <fieldset className="m-0 mb-7 border-0 p-0">
        <legend className="m-0 mb-2 p-0 font-serif text-[26px] leading-[1.25] font-semibold">
          <h1 className="m-0">How many of the questions on the pre-quiz did you guess on?</h1>
        </legend>
        <p className="m-0 mb-5 text-muted">Please be honest! Guessing is completely expected given the topic, this will help us read your answers correctly :)</p>
        <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
          {Array.from({ length: TEST.length + 1 }, (_, n) => (
            <ChoiceButton key={n} square selected={count === n} onClick={() => setCount(n)} className="w-full sm:w-[52px]">
              {n}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <div className="flex justify-end">
        <Button
          disabled={count === null}
          onClick={() => {
            if (count === null) return
            setGuessCount(count)
            next()
          }}
        >
          Start the lesson
        </Button>
      </div>
    </Card>
  )
}
