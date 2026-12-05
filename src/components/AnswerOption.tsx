export type AnswerState = 'idle' | 'selected' | 'correct' | 'incorrect' | 'disabled'

export const LETTERS = 'ABCD'

const rowStyles: Record<AnswerState, string> = {
  idle: 'cursor-pointer border-field bg-white text-ink',
  selected: 'cursor-pointer border-primary bg-primary-soft text-ink',
  correct: 'border-correct bg-correct-bg text-ink',
  incorrect: 'border-incorrect bg-incorrect-bg text-ink',
  disabled: 'border-field-faint bg-white text-muted',
}

const letterStyles: Record<AnswerState, string> = {
  idle: 'bg-chip text-ink-secondary',
  selected: 'bg-primary text-white',
  correct: 'bg-correct text-white',
  incorrect: 'bg-incorrect text-white',
  disabled: 'bg-chip text-muted',
}

const screenReaderNotes: Partial<Record<AnswerState, string>> = {
  correct: ' (correct answer)',
  incorrect: ' (your answer, incorrect)',
}

type AnswerOptionProps = {
  /** Position in the list; picks the letter A to D. */
  index: number
  text: string
  state?: AnswerState
  onClick?: () => void
}

export function AnswerOption({ index, text, state = 'idle', onClick }: AnswerOptionProps) {
  const interactive = state === 'idle' || state === 'selected'
  const note = screenReaderNotes[state]
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      aria-pressed={interactive ? state === 'selected' : undefined}
      className={`flex min-h-12 w-full items-center gap-3 rounded-[10px] border-[1.5px] px-4 py-3 text-left text-[15px] leading-[1.4] ${rowStyles[state]}`}
    >
      <span className={`flex size-7 flex-none items-center justify-center rounded-full text-[13px] font-bold ${letterStyles[state]}`}>{LETTERS[index]}</span>
      <span>
        {text}
        {note && <span className="sr-only">{note}</span>}
      </span>
    </button>
  )
}
