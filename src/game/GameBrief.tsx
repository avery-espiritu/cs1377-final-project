import type { ReactNode } from 'react'
import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { useStudy } from '../study/StudyProvider.tsx'

type GameBriefProps = {
  eyebrow?: string
  title: string
  lead: string
  points: ReactNode[]
  /** Tailwind classes for the callout panel (bg + border + text). */
  panelClassName: string
  /** Tailwind class for bullet markers. */
  bulletClassName: string
  cta?: string
}

/** Shared pre-lesson explainer used by leaderboard, timed, and (as a block) quests. */
export function GameBrief({
  eyebrow = 'Before you start',
  title,
  lead,
  points,
  panelClassName,
  bulletClassName,
  cta = 'Start the lesson',
}: GameBriefProps) {
  const { next } = useStudy()

  return (
    <Card width="full" padding="lg">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="m-0 mb-2 font-serif text-[30px] font-bold">{title}</h1>
      <p className="m-0 mb-5 text-ink-secondary">{lead}</p>
      <ul className={`m-0 mb-7 list-none rounded-2xl border p-5 ${panelClassName}`}>
        {points.map((point, index) => (
          <li key={index} className="relative m-0 mb-3 pl-6 text-[15px] leading-snug last:mb-0">
            <span aria-hidden className={`absolute top-1.5 left-0 size-2 rounded-full ${bulletClassName}`} />
            {point}
          </li>
        ))}
      </ul>
      <div className="flex justify-end">
        <Button onClick={() => next()}>{cta}</Button>
      </div>
    </Card>
  )
}
