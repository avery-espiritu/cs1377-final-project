import { useStudy } from '../study/StudyProvider.tsx'
import { getGameLayer } from './layers.ts'

export function useGame() {
  return getGameLayer(useStudy().state.condition)
}
