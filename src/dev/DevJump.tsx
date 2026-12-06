import { buildFlow } from '../study/flow.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { ScreenId } from '../study/types.ts'
import { devStateFor } from './devState.ts'

/** "Jump to screen" menu at the bottom of the page. Only loaded by `npm run dev`. */
export default function DevJump() {
  const { state, restore, disablePersist } = useStudy()
  return (
    <div className="mx-auto mb-6 w-fit rounded-xl bg-ink px-3 py-2 text-[13px] text-line">
      <label className="flex items-center gap-2">
        Dev: jump to
        <select
          value={state.screen}
          onChange={event => {
            disablePersist()
            restore(devStateFor(event.target.value as ScreenId, state))
          }}
          className="min-h-8 rounded-md bg-white px-2 text-ink"
        >
          {buildFlow(state.condition).map(screen => (
            <option key={screen}>{screen}</option>
          ))}
        </select>
      </label>
    </div>
  )
}
