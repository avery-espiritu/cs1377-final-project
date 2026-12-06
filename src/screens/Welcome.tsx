import { useState } from 'react'
import { Button } from '../components/Button.tsx'
import { isCondition } from '../study/assign.ts'
import { CONDITIONS } from '../study/schedule.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { Condition } from '../study/types.ts'

/** TEMP: remove with VITE_ALLOW_CONDITION_PICKER and the testOverride rules branch. */
const ALLOW_CONDITION_PICKER = import.meta.env.VITE_ALLOW_CONDITION_PICKER === 'true'

function conditionFromUrl(): Condition | '' {
  if (!ALLOW_CONDITION_PICKER || typeof window === 'undefined') return ''
  const value = new URLSearchParams(window.location.search).get('condition') ?? ''
  return isCondition(value) ? value : ''
}

export function Welcome() {
  const { participantId, startStudy, startError, starting } = useStudy()
  const [consented, setConsented] = useState(false)
  const [forceCondition, setForceCondition] = useState<Condition | ''>(() => conditionFromUrl())

  return (
    <div className="mx-auto mt-2 flex max-w-[860px] flex-col items-center gap-5">
      <h1 className="m-0 text-center font-serif text-5xl leading-[1.05] font-bold tracking-[-0.01em] text-welcome-navy sm:text-[64px]">CS1377 Education Study</h1>
      <section className="flex w-full flex-col gap-5 rounded-[28px] bg-welcome-panel px-6 pt-10 pb-6 text-welcome-ink sm:px-10">
        <div className="flex flex-col gap-4 text-base text-welcome-ink-secondary">
          <p className="m-0">
            Thank you for participating in our study for our final project in CS1377: Tools for Thought! This study should take around 15-20 mins and you'll be directed to a website where you will
            participate in a lesson about an unfamilar topic and answer some questions along the way. Please try to do this in one sitting and without additional assistance.
          </p>
          <p className="m-0">
            We will be recording your answers, how long you spend on each page, and your survey responses. We will optionally be asking for your name (these fields are optional and will not be required for participation).
          </p>
          <p className="m-0">If you have any questions, please email avery_espiritu@brown.edu or madison_olds_brown.edu. Thanks again!</p>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-[14px] bg-welcome-card p-4">
          <input type="checkbox" checked={consented} onChange={event => setConsented(event.target.checked)} className="mt-0.5 size-5 flex-none accent-welcome-navy" />
          <span>I am 18 or older, I have read this page, and I agree to take part.</span>
        </label>
        {ALLOW_CONDITION_PICKER && (
          <label className="flex flex-col gap-2 rounded-[14px] border border-dashed border-welcome-navy/40 bg-welcome-card p-4 text-sm">
            <span className="font-semibold text-welcome-ink">Testing only — condition</span>
            <select
              value={forceCondition}
              onChange={event => setForceCondition(event.target.value === '' ? '' : (event.target.value as Condition))}
              className="min-h-10 rounded-lg border border-line bg-white px-3 text-ink"
            >
              <option value="">Random (schedule)</option>
              {CONDITIONS.map(condition => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
            <span className="text-welcome-ink-secondary">Use a private/incognito window for a fresh participant. Or open with ?condition=quests</span>
          </label>
        )}
        {startError && (
          <p role="alert" className="m-0 rounded-[14px] bg-incorrect-bg px-4 py-3 text-sm text-incorrect-ink">
            {startError}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] text-welcome-ink-secondary">
            Participant ID <strong className="text-welcome-ink">{participantId ?? '(pending)'}</strong>
          </span>
          <Button
            variant="welcome"
            disabled={!consented || starting || !participantId}
            onClick={() => void startStudy(forceCondition || undefined)}
          >
            {starting ? 'Starting…' : 'Begin'}
          </Button>
        </div>
      </section>
    </div>
  )
}
