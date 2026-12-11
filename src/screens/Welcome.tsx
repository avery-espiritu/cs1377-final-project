import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { useStudy } from '../study/StudyProvider.tsx'

export function Welcome() {
  const { participantId, startStudy, startError, starting } = useStudy()
  const [consented, setConsented] = useState(false)

  return (
    <div className="mx-auto mt-2 flex max-w-[860px] flex-col items-center gap-5">
      <h1 className="m-0 text-center font-serif text-4xl leading-[1.05] font-bold tracking-[-0.01em] text-welcome-navy sm:text-[64px]">CS1377 Education Study</h1>
      <section className="flex w-full flex-col gap-5 rounded-[28px] bg-welcome-panel px-5 pt-8 pb-6 text-welcome-ink sm:px-10 sm:pt-10">
        <div className="flex flex-col gap-4 text-base text-welcome-ink-secondary">
          <p className="m-0">
            Thank you for participating in our study for our final project in CS1377: Tools for Thought! This study should take around 15-20 mins and you'll be directed to participate in a lesson about an unfamilar topic and answer some questions along the way. Please try to do this in one sitting and without additional assistance.
          </p>
          <p className="m-0">
            We will be recording your answers, how long you spend on each page, and your survey responses. We will optionally be asking for your name (these fields are optional and will not be required for participation).
          </p>
          <p className="m-0">If you have any questions, please email avery_espiritu@brown.edu or madison_olds_brown.edu. Thanks again!</p>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-welcome-card p-4">
          <input type="checkbox" checked={consented} onChange={event => setConsented(event.target.checked)} className="mt-0.5 size-5 flex-none accent-welcome-navy" />
          <span>I have read this page and I agree to take part.</span>
        </label>
        {startError && (
          <p role="alert" className="m-0 rounded-[14px] bg-incorrect-bg px-4 py-3 text-sm text-incorrect-ink">
            {startError}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] text-welcome-ink-secondary">
            Participant ID <strong className="text-welcome-ink">{participantId ?? '(pending)'}</strong>
          </span>
          <Button variant="welcome" disabled={!consented || starting || !participantId} onClick={() => void startStudy()} className="w-full sm:w-auto">
            {starting ? 'Starting…' : 'Begin'}
          </Button>
        </div>
      </section>
    </div>
  )
}
