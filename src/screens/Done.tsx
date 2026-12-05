import { Card } from '../components/Card.tsx'
import { TEST } from '../content/test.ts'
import { useGame } from '../game/useGame.ts'
import { useStudy } from '../study/StudyProvider.tsx'

export function Done() {
  const { state } = useStudy()
  const { debrief } = useGame()

  return (
    <Card padding="lg" className="text-center">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="mx-auto mb-2 text-primary">
        <circle cx="12" cy="12" r="10" />
        <path d="M7 12.5l3 3 7-7" />
      </svg>
      <h1 className="m-0 mb-2 font-serif text-[32px] font-bold">Thank you, you're all done</h1>
      <p className="m-0 mb-7 text-ink-secondary">Your responses have been saved. You can close this page.</p>
      <div className="mb-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
        <div className="rounded-xl bg-surface p-[18px]">
          <div className="text-[13px] text-muted">Before the lesson</div>
          <div className="font-serif text-[28px] font-bold">
            {state.preScore} / {TEST.length}
          </div>
        </div>
        <div className="rounded-xl bg-primary-tint p-[18px]">
          <div className="text-[13px] text-primary-dark">After the lesson</div>
          <div className="font-serif text-[28px] font-bold text-primary-dark">
            {state.postScore} / {TEST.length}
          </div>
        </div>
      </div>
      {debrief && <p className="m-0 mb-5 rounded-[10px] bg-surface px-4 py-3 text-left text-sm text-ink-secondary">{debrief}</p>}
      <div className="inline-flex flex-col gap-1 rounded-xl border-[1.5px] border-dashed border-placeholder px-6 py-3.5">
        <span className="text-[13px] text-muted">Completion code for course credit</span>
        <span className="font-serif text-[22px] font-bold tracking-[0.08em]">{state.completionCode}</span>
      </div>
    </Card>
  )
}
