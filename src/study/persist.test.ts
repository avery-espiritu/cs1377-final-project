import { deleteField } from 'firebase/firestore'
import { describe, expect, it } from 'vitest'
import { gameForWrite, stripUndefined } from './persist.ts'

describe('stripUndefined', () => {
  it('removes undefined keys deeply', () => {
    expect(stripUndefined({ a: 1, b: undefined, nested: { c: undefined, d: 2 } })).toEqual({
      a: 1,
      nested: { d: 2 },
    })
  })
})

describe('gameForWrite', () => {
  it('strips undefined and clears returnScreen when absent', () => {
    const written = gameForWrite({ chosen: ['finish'], earned: [], returnScreen: undefined })
    expect(written.chosen).toEqual(['finish'])
    expect(written.earned).toEqual([])
    expect('returnScreen' in written).toBe(true)
    expect(written.returnScreen).toEqual(deleteField())
  })

  it('keeps returnScreen when set', () => {
    expect(gameForWrite({ chosen: [], earned: [], returnScreen: 'read-1' })).toEqual({
      chosen: [],
      earned: [],
      returnScreen: 'read-1',
    })
  })
})
