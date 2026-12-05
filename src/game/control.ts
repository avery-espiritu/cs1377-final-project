import type { GameLayer } from './types.ts'

const Nothing = () => null

export const control: GameLayer = {
  HeaderChip: Nothing,
  Sidebar: Nothing,
  onAnswer: () => undefined,
  extraScreens: [],
}
