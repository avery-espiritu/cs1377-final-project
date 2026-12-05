import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { ChoiceButton } from '../components/ChoiceButton.tsx'
import { useStudy } from '../study/StudyProvider.tsx'
import type { AboutAnswer } from '../study/types.ts'

const QUESTIONS = [
  { key: 'ttt', text: 'Are you taking the Tools for Thought class this semester?' },
  { key: 'brown', text: 'Are you a Brown University student?' },
] as const

const ANSWERS: AboutAnswer[] = ['Yes', 'No', 'Prefer not to say']

export function AboutYou() {
  const { submitAbout, next } = useStudy()
  const [answers, setAnswers] = useState<{ ttt: AboutAnswer | null; brown: AboutAnswer | null }>({ ttt: null, brown: null })
  const { ttt, brown } = answers

  return (
    <Card>
      <Eyebrow>Before you start</Eyebrow>
      <h1 className="m-0 mb-2 font-serif text-[30px] font-bold">Two quick questions about you</h1>
      <div className="mb-7 flex flex-col gap-[22px]">
        {QUESTIONS.map(question => (
          <fieldset key={question.key} className="m-0 border-0 p-0">
            <legend className="mb-2.5 p-0 text-base font-semibold">{question.text}</legend>
            <div className="flex flex-wrap gap-2">
              {ANSWERS.map(answer => (
                <ChoiceButton key={answer} selected={answers[question.key] === answer} onClick={() => setAnswers({ ...answers, [question.key]: answer })}>
                  {answer}
                </ChoiceButton>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="flex justify-end">
        <Button
          disabled={!ttt || !brown}
          onClick={() => {
            if (!ttt || !brown) return
            submitAbout({ ttt, brown })
            next()
          }}
        >
          Continue to the first quiz
        </Button>
      </div>
    </Card>
  )
}
