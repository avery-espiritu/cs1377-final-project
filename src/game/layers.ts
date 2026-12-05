import type { Condition } from '../study/types.ts'
import { control } from './control.ts'
import type { GameLayer } from './types.ts'

const layers: Partial<Record<Condition, GameLayer>> = { control }

export function getGameLayer(condition: Condition): GameLayer {
  return layers[condition] ?? control
}
