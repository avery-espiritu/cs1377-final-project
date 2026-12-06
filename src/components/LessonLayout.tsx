import type { ReactNode } from 'react'
import { ProgressBar } from './ProgressBar.tsx'

export type OutlineItem = {
  title: string
  completed: boolean
  locked: boolean
  /** Defaults to "Quiz"; e.g. "Quiz 3/4" once the topic quiz is done. */
  quizLabel?: string
}

export type LessonView = { topic: number; view: 'read' | 'quiz' }

type LessonLayoutProps = {
  items: OutlineItem[]
  current?: LessonView
  /** 0 to 1. */
  progress: number
  onRead: (topic: number) => void
  onQuiz: (topic: number) => void
  title?: string
  /** Game cards (leaderboard, goals, timer score) shown above the outline. */
  sidebarExtra?: ReactNode
  children: ReactNode
}

const outlineButton = 'min-h-8 rounded-lg border px-3 text-[13px] font-semibold disabled:cursor-not-allowed'

function outlineButtonStyle(on: boolean, locked: boolean) {
  if (on) return 'cursor-pointer border-primary bg-primary text-white'
  if (locked) return 'border-line bg-white text-muted'
  return 'cursor-pointer border-border bg-white text-ink'
}

export function LessonLayout({ items, current, progress, onRead, onQuiz, title = 'The Great Emu War', sidebarExtra, children }: LessonLayoutProps) {
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100)
  return (
    <div className="flex flex-wrap items-start gap-6">
      <aside className="flex max-w-[320px] flex-[1_1_260px] flex-col gap-4">
        {sidebarExtra}
        <nav aria-label="Lesson outline" className="rounded-2xl border border-card-border bg-white p-4">
          <div className="mb-1 font-serif text-base font-semibold">{title}</div>
          <div className="mb-3.5">
            <ProgressBar value={progress} label={`Lesson progress | ${percent}%`} />
          </div>
          <ol className="m-0 flex list-none flex-col gap-1 p-0">
            {items.map((item, index) => {
              const active = current?.topic === index
              const readOn = active && current?.view === 'read'
              const quizOn = active && current?.view === 'quiz'
              return (
                <li key={item.title} className={`rounded-[10px] p-2.5 ${active ? 'bg-primary-tint' : ''}`}>
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className={`flex size-[26px] flex-none items-center justify-center rounded-full text-[13px] font-bold ${item.completed ? 'bg-primary text-white' : 'bg-track text-ink-secondary'}`}
                    >
                      {item.completed ? '✓' : index + 1}
                    </span>
                    <span className={`font-semibold ${item.locked ? 'text-muted' : ''}`}>
                      {item.title}
                      {item.completed && <span className="sr-only"> (completed)</span>}
                      {item.locked && <span className="sr-only"> (locked until the previous topic is finished)</span>}
                    </span>
                  </div>
                  <div className="mt-1.5 flex gap-1.5 pl-9">
                    <button type="button" onClick={() => onRead(index)} disabled={item.locked} aria-current={readOn ? 'page' : undefined} className={`${outlineButton} ${outlineButtonStyle(readOn, item.locked)}`}>
                      Read<span className="sr-only"> {item.title}</span>
                    </button>
                    <button type="button" onClick={() => onQuiz(index)} disabled={item.locked} aria-current={quizOn ? 'page' : undefined} className={`${outlineButton} ${outlineButtonStyle(quizOn, item.locked)}`}>
                      {item.quizLabel ?? 'Quiz'}
                      <span className="sr-only"> {item.title}</span>
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">{children}</div>
    </div>
  )
}
