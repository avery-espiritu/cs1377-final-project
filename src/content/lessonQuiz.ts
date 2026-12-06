import type { LessonQuestion } from './types.ts'

/** One question list per topic, in the same order as TOPICS. */
export const QUIZ: LessonQuestion[][] = [
  [
    {
      id: 't1-q1',
      question: 'What is an emu?',
      options: ['A small bird that can fly', 'A large bird that can fly', 'A small flightless bird', 'A large flightless bird'],
      correct: 3,
      explanation: 'Emus are large flightless birds native to Australia.',
    },
    {
      id: 't1-q5',
      question: 'During what year did the Great Emu War take place?',
      options: ['1932', '1929', '1942', '1936'],
      correct: 0,
      explanation: 'The Great Emu War took place in 1932.',
    },
    {
      id: 't1-q2',
      question: 'Veterans of which war owned most of the farms the emus damaged?',
      options: ['Vietnam War', 'World War II', 'World War I', 'New Zealand Wars'],
      correct: 2,
      explanation: 'The land went to soldiers returning from the First World War.',
    },
    {
      id: 't1-q3',
      question: 'By 1932, how did the state classify emus?',
      options: ['Protected species', 'Endangered', 'Least concern', 'Vermin'],
      correct: 3,
      explanation: 'Emus were classed as vermin, so farmers were allowed to kill them.',
    },
    {
      id: 't1-q4',
      question: 'Why did the crop damage matter so much in 1932?',
      options: ['It made the Great Depression worse for farmers', 'It pushed Australia into a second depression', 'It ruined the soil for good', 'It left other pests without food'],
      correct: 0,
      explanation: 'Wheat prices had already collapsed, so lost crops hit struggling farmers hard.',
    },
  ],
  [
    {
      id: 't2-q1',
      question: 'What weapons did the soldiers bring?',
      options: ['Two Lewis machine guns', 'Artillery cannons', 'Hunting rifles only', 'Poison bait'],
      correct: 0,
      explanation: 'They brought two Lewis guns and 10,000 rounds.',
    },
    {
      id: 't2-q2',
      question: 'Who led the military operation?',
      options: ['Major G.P.W. Meredith', 'General John Monash', 'Sir George Pearce', 'Captain James Cook'],
      correct: 0,
      explanation: 'Major Meredith led it. Pearce was the minister who approved it.',
    },
    {
      id: 't2-q3',
      question: 'Around how fast can an emu run?',
      options: ['30 mph', '55 mph', '40 mph', '25 mph'],
      correct: 0,
      explanation: 'About 50 km/h (30 mph), faster than the army truck on rough ground.',
    },
    {
      id: 't2-q4',
      question: 'What went wrong at the ambush near the dam?',
      options: ['The gun jammed', 'The soldiers fell asleep', 'It rained too hard to shoot', 'The emus never showed up'],
      correct: 0,
      explanation: 'The gun jammed after only a few birds were hit, and the rest escaped.',
    },
  ],
  [
    {
      id: 't3-q1',
      question: 'Who are usually seen as the unofficial winners?',
      options: ['The emus', 'The soldiers', 'The farmers'],
      correct: 0,
      explanation: 'The army withdrew and the emu population was barely affected.',
    },
    {
      id: 't3-q2',
      question: 'About how many rounds were fired per emu killed?',
      options: ['About 1', 'About 10', 'About 100', 'About 1,000'],
      correct: 1,
      explanation: '9,860 rounds for 986 reported kills is about 10 each.',
    },
    {
      id: 't3-q3',
      question: 'What replaced the military in controlling emus?',
      options: ['Bounties and exclusion fences', 'A second, larger army operation', 'Importing predators', 'Nothing at all'],
      correct: 0,
      explanation: 'Bounties proved far more effective, and fences were extended.',
    },
  ],
]
