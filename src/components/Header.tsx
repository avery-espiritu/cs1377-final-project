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
        <div aria-hidden className="hidden lg:block" />
        <Stepper current={step} />
        <div className="flex min-h-9 flex-wrap items-center gap-2 lg:justify-end">{gameChip}</div>
      </div>
    </header>
  )
}
