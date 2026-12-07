import { describe, expect, it } from 'vitest'
import { isLessonArea } from '../study/flow.ts'
import { CONDITIONS } from '../study/schedule.ts'
import type { ScreenId } from '../study/types.ts'
import { getGameLayer } from './layers.ts'

describe('game UI visibility', () => {
  it('keeps pre-quiz, final quiz, and survey outside the lesson area so App omits game chrome', () => {
    const off: ScreenId[] = ['welcome', 'about', 'pre', 'guess', 'post', 'survey', 'done']
    for (const screen of off) expect(isLessonArea(screen)).toBe(false)

    expect(isLessonArea('read-1')).toBe(true)
    expect(isLessonArea('quiz-1')).toBe(true)
    expect(isLessonArea('results-1')).toBe(true)
    expect(isLessonArea('goals')).toBe(true)
    expect(isLessonArea('brief-leaderboard')).toBe(true)
    expect(isLessonArea('brief-timed')).toBe(true)
  })

  it('registers a distinct layer for every condition with no control fallback', () => {
    const layers = CONDITIONS.map(condition => getGameLayer(condition))
    expect(new Set(layers).size).toBe(4)
    expect(getGameLayer('timed').questionTimer?.seconds).toBe(10)
    expect(getGameLayer('timed').ReadingTimer).toBeTypeOf('function')
    expect(getGameLayer('quests').extraScreens.map(extra => extra.id)).toEqual(['goals'])
    expect(getGameLayer('leaderboard').extraScreens.map(extra => extra.id)).toEqual(['brief-leaderboard'])
    expect(getGameLayer('timed').extraScreens.map(extra => extra.id)).toEqual(['brief-timed'])
    expect(getGameLayer('control').extraScreens).toEqual([])
    expect(getGameLayer('leaderboard').debrief).toMatch(/simulated/)
    expect(getGameLayer('control').HeaderChip).not.toBe(getGameLayer('leaderboard').HeaderChip)
  })
})
