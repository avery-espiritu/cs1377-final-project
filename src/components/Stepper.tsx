export const STEPS = ['Welcome', 'Pre-quiz', 'Lesson', 'Final quiz', 'Survey'] as const

type StepperProps = {
  /** Index into STEPS. Pass STEPS.length to show every step as done. */
  current: number
}

export function Stepper({ current }: StepperProps) {
  return (
    <ol aria-label="Study progress" className="m-0 flex list-none flex-wrap gap-1.5 p-0">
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
  )
}
