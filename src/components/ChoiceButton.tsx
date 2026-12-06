import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

type ChoiceButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'children'> & {
  selected: boolean
  onClick: () => void
  /** Fixed 52px width, for number scales. */
  square?: boolean
  /** Render as role="radio" (inside a role="radiogroup") instead of a toggle button. */
  radio?: boolean
  ref?: Ref<HTMLButtonElement>
  children: ReactNode
}

/** One option in a pick-one group (Yes/No, 0-7, agreement scale). Wrap a set in a fieldset with a legend, or a radiogroup. */
export function ChoiceButton({ selected, onClick, square = false, radio = false, className = '', children, ...props }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      role={radio ? 'radio' : undefined}
      aria-checked={radio ? selected : undefined}
      aria-pressed={radio ? undefined : selected}
      onClick={onClick}
      className={`min-h-12 cursor-pointer rounded-[10px] border-[1.5px] font-semibold ${square ? 'w-[52px]' : 'px-5'} ${selected ? 'border-primary bg-primary text-white' : 'border-field bg-white text-ink hover:border-primary'} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
