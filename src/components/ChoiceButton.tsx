import type { ReactNode } from 'react'

type ChoiceButtonProps = {
  selected: boolean
  onClick: () => void
  /** Fixed 52px width, for number scales. */
  square?: boolean
  children: ReactNode
}

/** One option in a pick-one group (Yes/No, 0-7, 1-5). Wrap a set of them in a fieldset with a legend. */
export function ChoiceButton({ selected, onClick, square = false, children }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-12 cursor-pointer rounded-[10px] border-[1.5px] font-semibold ${square ? 'w-[52px]' : 'px-5'} ${selected ? 'border-primary bg-primary text-white' : 'border-field bg-white text-ink hover:border-primary'}`}
    >
      {children}
    </button>
  )
}
