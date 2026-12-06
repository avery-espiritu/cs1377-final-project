import type { Condition } from '../study/types.ts'
import { control } from './control.ts'
import type { GameLayer } from './types.ts'

const layers: Partial<Record<Condition, GameLayer>> = { control }

export function getGameLayer(condition: Condition): GameLayer {
  const layer = layers[condition]
  if (!layer) {
    console.warn(`No game layer for condition "${condition}" yet; falling back to control.`)
    return control
  }
  return layer
}
