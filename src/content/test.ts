import type { Question } from './types.ts'

/** The pre-quiz and final quiz use the same 7 items; the final quiz shows them in POST_ORDER. */
export const TEST: Question[] = [
  {
    id: 'test-1',
    question: 'What country is the emu native to?',
    options: ['England', 'Rwanda', 'Australia', 'Brazil'],
    correct: 2,
  },
  {
    id: 'test-2',
    question: 'Which of these is NOT a reason the emus were destroying crops?',
    options: ['They broke fences, which let other pests in', 'They ate the crops', 'A coating on their feet harms most crops', 'They trampled the crops'],
    correct: 2,
  },
  {
    id: 'test-3',
    question: 'How did the public react to the Great Emu War?',
    options: ['They were proud of the soldiers for trying', 'They found it cruel, and ridiculous to lose to flightless birds', 'Many people tried to join the fight'],
    correct: 1,
  },
  {
    id: 'test-4',
    question: 'What kept emus away after the “war” ended?',
    options: ['Nothing further was tried', 'Planting decoy crops away from the farms', 'More large-scale culls', 'Extended fencing'],
    correct: 3,
  },
  {
    id: 'test-5',
    question: 'How does Australian law treat emus today?',
    options: ['They are a protected species', 'Anyone can kill them freely', 'They are classed as vermin everywhere'],
    correct: 0,
  },
  {
    id: 'test-6',
    question: 'How did emu groups protect themselves from the soldiers?',
    options: ['They coordinated their running patterns', 'They warned each other with grunts and whistles', 'One bird kept watch while the others fed', 'They flapped their wings to signal it was safe'],
    correct: 2,
  },
  {
    id: 'test-7',
    question: 'Which of these is NOT a reason the emus were hard to defeat?',
    options: ['They could run up to 30 mph', 'Their body shape made them hard to hit', 'A gun jammed when many were in range', 'They scattered into small groups'],
    correct: 1,
  },
]

/** Indexes into TEST, in the order the final quiz shows them. */
export const POST_ORDER: number[] = [3, 0, 5, 1, 6, 2, 4]
