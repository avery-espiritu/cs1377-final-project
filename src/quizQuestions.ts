type Question = {
  question: string
  options: string[]
  // Set to the zero-based index of the correct choice once the question is ready.
  correct: number | null
}

// Replace each prompt and its choices. The two tests can use different banks.
const placeholders: Question[] = [
  { question: 'Question 1 prompt goes here.', options: ['Option A', 'Option B', 'Option C'], correct: null },
  { question: 'Question 2 prompt goes here.', options: ['Option A', 'Option B', 'Option C'], correct: null },
  { question: 'Question 3 prompt goes here.', options: ['Option A', 'Option B', 'Option C'], correct: null },
]

export const diagnosticQuestions = placeholders
export const recallQuestions = placeholders
