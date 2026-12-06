import { CONTROL_SURVEY } from '../content/survey.ts'
import type { GameLayer } from './types.ts'

const Nothing = () => null

export const control: GameLayer = {
  HeaderChip: Nothing,
  Sidebar: Nothing,
  onAnswer: () => undefined,
  extraScreens: [],
  surveyItems: CONTROL_SURVEY,
}
