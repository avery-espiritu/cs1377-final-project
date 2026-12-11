export const STEPS = ['Welcome', 'Pre-quiz', 'Lesson', 'Final quiz', 'Survey'] as const

type StepperProps = {
  /** Index into STEPS. Pass STEPS.length to show every step as done. */
  current: number
}

export function Stepper({ current }: StepperProps) {
  const allDone = current >= STEPS.length
  const stepIndex = Math.min(Math.max(0, current), STEPS.length - 1)

  return (
    <>
      <div aria-label="Study progress" className="flex items-center gap-2 rounded-full bg-primary-soft py-1.5 pr-3.5 pl-2 text-[13px] font-semibold text-primary-dark md:hidden">
        <span aria-hidden className="flex size-[22px] items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {allDone ? '✓' : stepIndex + 1}
        </span>
        <span>{allDone ? `All ${STEPS.length} steps complete` : `Step ${stepIndex + 1} of ${STEPS.length} | ${STEPS[stepIndex]}`}</span>
      </div>
      <ol aria-label="Study progress" className="m-0 hidden list-none flex-wrap gap-1.5 p-0 md:flex">
        {STEPS.map((label, index) => {
          const done = index < current
          const now = index === current
          return (
            <li
              key={label}
              aria-current={now ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-full py-[5px] pr-3 pl-[5px] text-[13px] ${now ? 'bg-primary-soft font-semibold text-primary-dark' : done ? 'text-primary' : 'text-muted'}`}
            >
              <span
                aria-hidden
                className={`flex size-[22px] items-center justify-center rounded-full text-xs font-bold ${now || done ? 'bg-primary text-white' : 'bg-track text-ink-secondary'}`}
              >
                {done ? '✓' : index + 1}
              </span>
              {label}
              {done && <span className="sr-only"> (completed)</span>}
            </li>
          )
        })}
      </ol>
    </>
  )
}
