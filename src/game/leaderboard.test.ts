import { describe, expect, it } from 'vitest'
import { nearbyRows } from './leaderboard.tsx'
import type { LeaderboardRow } from './leaderboard.tsx'

/** Eight-row board with "You" at the given 0-based position. */
function boardWithYouAt(position: number): LeaderboardRow[] {
  return Array.from({ length: 8 }, (_, index) => ({
    name: index === position ? 'You' : `Learner ${index}`,
    pts: 800 - index * 100,
    you: index === position,
  }))
}

describe('nearbyRows (phone leaderboard)', () => {
  it('shows you and one place below when you are first', () => {
    const shown = nearbyRows(boardWithYouAt(0))
    expect(shown.map(s => s.rank)).toEqual([1, 2])
    expect(shown[0].row.you).toBe(true)
  })

  it('shows two places above, you, and one place below in the middle', () => {
    const shown = nearbyRows(boardWithYouAt(4))
    expect(shown.map(s => s.rank)).toEqual([3, 4, 5, 6])
    expect(shown.find(s => s.row.you)?.rank).toBe(5)
  })

  it('shows two places above and you when you are last', () => {
    const shown = nearbyRows(boardWithYouAt(7))
    expect(shown.map(s => s.rank)).toEqual([6, 7, 8])
    expect(shown[shown.length - 1].row.you).toBe(true)
  })

  it('keeps ranks that match the full board', () => {
    const rows = boardWithYouAt(2)
    const shown = nearbyRows(rows)
    for (const { row, rank } of shown) {
      expect(rows[rank - 1]).toBe(row)
    }
  })
})
