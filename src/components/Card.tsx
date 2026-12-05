import type { ReactNode } from 'react'

const widths = { narrow: 'mx-auto max-w-[760px]', wide: 'mx-auto max-w-[820px]', full: '' }

type CardProps = {
  width?: keyof typeof widths
  padding?: 'md' | 'lg'
  as?: 'section' | 'article' | 'div'
  className?: string
  children: ReactNode
}

export function Card({ width = 'narrow', padding = 'md', as: Tag = 'section', className = '', children }: CardProps) {
  return <Tag className={`rounded-2xl border border-card-border bg-white p-6 ${padding === 'lg' ? 'sm:p-10' : 'sm:p-9'} ${widths[width]} ${className}`}>{children}</Tag>
}

/** Small uppercase label above a screen title, e.g. "Before you start". */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="m-0 mb-1.5 text-[13px] font-semibold tracking-[0.06em] text-primary uppercase">{children}</p>
}
