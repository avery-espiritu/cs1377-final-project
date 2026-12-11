import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { ChoiceButton } from '../components/ChoiceButton.tsx'
import { useStudy } from '../study/StudyProvider.tsx'
import type { AboutAnswer } from '../study/types.ts'

const QUESTIONS = [
  { key: 'brown', text: 'Are you a Brown University student?' },
  { key: 'tft', text: 'Are you taking CS1377: Tools for Thought this semester?' },
] as const

const ANSWERS: AboutAnswer[] = ['Yes', 'No', 'Prefer not to say']

const fieldClass =
  'min-h-12 w-full rounded-[10px] border-[1.5px] border-field bg-white px-4 text-[15px] text-ink outline-none focus-visible:border-primary'

export function AboutYou() {
  const { submitAbout, next } = useStudy()
  const [tft, setTft] = useState<AboutAnswer | null>(null)
  const [brown, setBrown] = useState<AboutAnswer | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const needsName = tft === 'Yes'
  const nameFilled = firstName.trim() !== '' && lastName.trim() !== ''
  const canContinue = !!tft && !!brown && (!needsName || nameFilled)

  const finish = (names: { firstName: string; lastName: string }) => {
    if (!tft || !brown) return
    submitAbout({
      tft,
      brown,
      firstName: names.firstName.trim(),
      lastName: names.lastName.trim(),
    })
    next()
  }

  return (
    <Card>
      <Eyebrow>Before you start</Eyebrow>
      <h1 className="m-0 mb-2 font-serif text-[26px] font-bold sm:text-[30px]">A few quick questions about you</h1>
      <p className="m-0 mb-6 text-muted">This won't change your lesson experience, just for us to know who participated.</p>
      <div className="mb-7 flex flex-col gap-[22px]">
        {QUESTIONS.map(question => {
          const value = question.key === 'tft' ? tft : brown
          const setValue = question.key === 'tft' ? setTft : setBrown
          return (
            <fieldset key={question.key} className="m-0 border-0 p-0">
              <legend className="mb-2.5 p-0 text-base font-semibold">{question.text}</legend>
              <div className="flex flex-wrap gap-2">
                {ANSWERS.map(answer => (
                  <ChoiceButton key={answer} selected={value === answer} onClick={() => setValue(answer)}>
                    {answer}
                  </ChoiceButton>
                ))}
              </div>
            </fieldset>
          )
        })}

        <div className={needsName ? 'rounded-xl border-[1.5px] border-primary bg-primary-soft p-4' : undefined}>
          {needsName ? (
            <p className="m-0 mb-3 text-sm font-semibold text-primary-dark">
              Please enter your first and last name so we can give you extra credit for the final project. You can skip if you prefer not to receive credit.
            </p>
          ) : (
            <p className="m-0 mb-3 text-sm text-muted">Name (optional)</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              First name
              <input
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={event => setFirstName(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Last name
              <input
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={event => setLastName(event.target.value)}
                className={fieldClass}
              />
            </label>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {needsName && !!tft && !!brown && (
          <Button variant="secondary" onClick={() => finish({ firstName: '', lastName: '' })} className="w-full sm:w-auto">
            Skip name
          </Button>
        )}
        <Button disabled={!canContinue} onClick={() => finish({ firstName, lastName })} className="w-full sm:w-auto">
          Continue to the first quiz
        </Button>
      </div>
    </Card>
  )
}
