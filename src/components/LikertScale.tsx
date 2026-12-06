import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { SCALE_LABELS } from '../content/survey.ts'
import { ChoiceButton } from './ChoiceButton.tsx'

type LikertScaleProps = {
  /** id of the element holding the statement being rated. */
  labelledBy: string
  /** 1 to SCALE_LABELS.length, or null when unanswered. */
  value: number | null
  onChange: (value: number) => void
}

/** Agreement scale as a radiogroup: one tab stop, arrow keys move and select. */
export function LikertScale({ labelledBy, value, onChange }: LikertScaleProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const focusIndex = value === null ? 0 : value - 1

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const target = (index + step + SCALE_LABELS.length) % SCALE_LABELS.length
    onChange(target + 1)
    buttons.current[target]?.focus()
  }

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {SCALE_LABELS.map((label, index) => (
        <ChoiceButton
          key={label}
          radio
          ref={element => {
            buttons.current[index] = element
          }}
          selected={value === index + 1}
          tabIndex={index === focusIndex ? 0 : -1}
          onKeyDown={event => onKeyDown(event, index)}
          onClick={() => onChange(index + 1)}
          className="w-full text-sm"
        >
          {label}
        </ChoiceButton>
      ))}
    </div>
  )
}
