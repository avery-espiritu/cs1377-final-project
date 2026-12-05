import { useId } from 'react'
import { AnswerOption } from './AnswerOption.tsx'
import type { AnswerState } from './AnswerOption.tsx'

type QuestionCardProps = {
  question: string
  options: string[]
  selected: number | null
  onSelect: (index: number) => void
  /** Index of the right answer. Only shown when `revealed` is true. */
  correct?: number
  revealed?: boolean
  hint?: string
  /** `lg` matches the pre-quiz and final quiz; `md` matches the topic quizzes. */
  size?: 'md' | 'lg'
  headingLevel?: 'h1' | 'h2'
}

export function QuestionCard({ question, options, selected, onSelect, correct, revealed = false, hint, size = 'md', headingLevel = 'h2' }: QuestionCardProps) {
  const headingId = useId()
  const Heading = headingLevel
  const showAnswer = revealed && correct !== undefined

  const stateFor = (index: number): AnswerState => {
    if (showAnswer) return index === correct ? 'correct' : index === selected ? 'incorrect' : 'disabled'
    return index === selected ? 'selected' : 'idle'
  }

  return (
    <div>
      <Heading
        id={headingId}
        className={`font-serif font-bold ${size === 'lg' ? 'text-[26px] leading-[1.25]' : 'text-2xl leading-[1.3]'} ${hint ? 'mt-0 mb-2' : 'mt-2 mb-[18px]'}`}
      >
        {question}
      </Heading>
      {hint && <p className="mt-0 mb-5 text-sm text-muted">{hint}</p>}
      <div role="group" aria-labelledby={headingId} className="flex flex-col gap-2.5">
        {options.map((option, index) => (
          <AnswerOption key={option} index={index} text={option} state={stateFor(index)} onClick={() => onSelect(index)} />
        ))}
      </div>
    </div>
  )
}
