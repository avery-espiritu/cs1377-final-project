import { useId } from 'react'

type ProgressBarProps = {
  /** 0 to 1. Values outside the range are clamped. */
  value: number
  label?: string
  /** Accessible name when there is no visible label. */
  ariaLabel?: string
  size?: 'sm' | 'md'
}

export function ProgressBar({ value, label, ariaLabel = 'Progress', size = 'md' }: ProgressBarProps) {
  const labelId = useId()
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div>
      {label && (
        <div id={labelId} className="mb-3 text-[13px] text-muted">
          {label}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel}
        className={`rounded-full bg-track ${size === 'sm' ? 'h-1.5' : 'h-2'}`}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
