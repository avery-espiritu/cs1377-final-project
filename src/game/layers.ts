import type { Condition } from '../study/types.ts'
import { control } from './control.ts'
import { leaderboard } from './leaderboard.tsx'
import { quests } from './quests.tsx'
import { timed } from './timed.tsx'
import type { GameLayer } from './types.ts'

const layers: Record<Condition, GameLayer> = { control, leaderboard, quests, timed }

export function getGameLayer(condition: Condition): GameLayer {
  return layers[condition]
}
