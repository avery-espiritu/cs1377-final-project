import { buildFlow } from '../study/flow.ts'
import { CONDITIONS } from '../study/schedule.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { Condition, ScreenId } from '../study/types.ts'
import { devStateFor } from './devState.ts'

/** Jump-to-screen + condition picker. Only loaded by `npm run dev`. */
export default function DevJump() {
  const { state, restore, disablePersist } = useStudy()
  const flow = buildFlow(state.condition)

  const jump = (screen: ScreenId, condition: Condition = state.condition) => {
    disablePersist()
    restore(devStateFor(screen, { ...state, condition }))
  }

  return (
    <div className="mx-auto mb-6 flex w-fit flex-wrap items-center gap-3 rounded-xl bg-ink px-3 py-2 text-[13px] text-line">
      <label className="flex items-center gap-2">
        Dev: condition
        <select
          value={state.condition}
          onChange={event => {
            const condition = event.target.value as Condition
            const nextFlow = buildFlow(condition)
            const screen = nextFlow.includes(state.screen) ? state.screen : 'welcome'
            jump(screen, condition)
          }}
          className="min-h-8 rounded-md bg-white px-2 text-ink"
        >
          {CONDITIONS.map(condition => (
            <option key={condition} value={condition}>
              {condition}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2">
        jump to
        <select value={state.screen} onChange={event => jump(event.target.value as ScreenId)} className="min-h-8 rounded-md bg-white px-2 text-ink">
          {flow.map(screen => (
            <option key={screen} value={screen}>
              {screen}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
