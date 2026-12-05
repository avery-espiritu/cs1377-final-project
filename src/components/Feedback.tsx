import type { ReactNode } from 'react'

export type FeedbackKind = 'correct' | 'incorrect' | 'skipped'

const titles: Record<FeedbackKind, string> = {
  correct: 'Correct',
  incorrect: 'Not quite',
  skipped: 'Skipped. Here’s the answer',
}

const styles: Record<FeedbackKind, string> = {
  correct: 'bg-correct-bg text-correct-ink',
  incorrect: 'bg-incorrect-bg text-incorrect-ink',
  skipped: 'bg-chip text-ink',
}

type FeedbackProps = {
  kind: FeedbackKind
  explanation: string
  /** Letter and text of the right answer, e.g. "B: About 10". Shown before the explanation. */
  answer?: string
  /** Filled by the game layers, e.g. points or a newly earned badge. */
  badge?: ReactNode
}

/** Not a live region itself: render it inside an always-mounted role="status" container so it gets announced. */
export function Feedback({ kind, explanation, answer, badge }: FeedbackProps) {
  return (
    <div className={`rounded-xl px-4 py-3.5 ${styles[kind]}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <strong>{titles[kind]}</strong>
        {badge}
      </div>
      <div className="mt-1">
        {answer && `The answer is ${answer}. `}
        {explanation}
      </div>
    </div>
  )
}
