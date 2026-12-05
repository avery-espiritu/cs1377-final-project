import type { ReactNode } from 'react'
import { Stepper } from './Stepper.tsx'

type HeaderProps = {
  /** Current study step; see Stepper. */
  step: number
  /** Condition-specific chips (points, badges, score). Empty in the control condition. */
  gameChip?: ReactNode
}

export function Header({ step, gameChip }: HeaderProps) {
  return (
    <header className="border-b border-card-border bg-white">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3.5 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-2.5 font-serif text-lg font-semibold">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
              <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
            </svg>
          </span>
          Learning Study
        </div>
        <Stepper current={step} />
        <div className="flex min-h-9 flex-wrap items-center gap-2 lg:justify-end">{gameChip}</div>
      </div>
    </header>
  )
}
