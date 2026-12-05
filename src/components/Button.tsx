import type { ButtonHTMLAttributes, Ref } from 'react'

type Variant = 'primary' | 'secondary' | 'welcome'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** `welcome` is the navy serif button on the welcome screen. Disabled buttons always use the disabled style. */
  variant?: Variant
  ref?: Ref<HTMLButtonElement>
}

const standard = 'min-h-12 rounded-[10px] px-[22px] text-[15px] font-semibold'

const shapes: Record<Variant, string> = {
  primary: standard,
  secondary: standard,
  welcome: 'min-h-11 rounded-xl px-9 font-serif text-[19px] font-bold',
}

const enabledStyles: Record<Variant, string> = {
  primary: 'cursor-pointer bg-primary text-white hover:bg-primary-dark',
  secondary: 'cursor-pointer border-[1.5px] border-border bg-white text-ink hover:bg-surface',
  welcome: 'cursor-pointer bg-welcome-navy text-welcome-panel',
}

const disabledStyles: Record<Variant, string> = {
  primary: 'cursor-not-allowed bg-disabled text-ink-secondary',
  secondary: 'cursor-not-allowed bg-disabled text-ink-secondary',
  welcome: 'cursor-not-allowed bg-welcome-disabled text-welcome-card',
}

export function Button({ variant = 'primary', type = 'button', disabled, className = '', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 ${shapes[variant]} ${disabled ? disabledStyles[variant] : enabledStyles[variant]} ${className}`}
      {...props}
    />
  )
}
