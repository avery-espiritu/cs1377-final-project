import type { Condition } from './types.ts'

export const CONDITIONS: Condition[] = ['control', 'leaderboard', 'quests', 'timed']

/** Fixed seed for the assignment schedule. Changing it reshuffles every future participant. */
export const SCHEDULE_SEED = 1377

/** Mulberry32: small seeded PRNG that returns the same sequence for a given seed. */
export function mulberry32(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], random: () => number) {
  const next = items.slice()
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

/** 40 blocks of the 4 conditions, each block shuffled. 160 entries total. */
export function buildSchedule(seed = SCHEDULE_SEED, blocks = 40): Condition[] {
  const random = mulberry32(seed)
  return Array.from({ length: blocks }, () => shuffle(CONDITIONS, random)).flat()
}
