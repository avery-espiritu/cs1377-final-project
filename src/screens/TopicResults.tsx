import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { useGame } from '../game/useGame.ts'
import { lessonScreen, topicAnswers, topicScore } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { TopicNumber } from '../study/types.ts'

export function TopicResults({ topic }: { topic: TopicNumber }) {
  const { state, goTo, next } = useStudy()
  const { TopicSummary } = useGame()
  const quiz = QUIZ[topic - 1]
  const answers = topicAnswers(state, topic)

  return (
    <Card width="full">
      <Eyebrow>
        Topic {topic} of {TOPICS.length} · Quiz complete
      </Eyebrow>
      <h1 className="m-0 mb-[18px] font-serif text-[30px] font-bold">
        You got {topicScore(state, topic)} of {quiz.length} right
      </h1>
      <ul className="m-0 mb-5 flex list-none flex-col gap-2 p-0">
        {quiz.map(question => {
          const answer = answers.find(a => a.itemId === question.id)
          return (
            <li key={question.id} className="flex items-start gap-2.5 text-[15px]">
              <span aria-hidden className={`flex size-6 flex-none items-center justify-center rounded-full text-[13px] font-bold text-white ${answer?.correct ? 'bg-correct' : 'bg-incorrect'}`}>
                {answer?.correct ? '✓' : '✕'}
              </span>
              <span>
                <span className="sr-only">{answer?.correct ? 'Correct: ' : answer?.skipped ? 'Skipped: ' : 'Incorrect: '}</span>
                {question.question}
              </span>
            </li>
          )
        })}
      </ul>
      {TopicSummary && <TopicSummary topic={topic} />}
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={() => goTo(lessonScreen('read', topic))}>
          Review the reading
        </Button>
        <Button onClick={next}>{topic < TOPICS.length ? `Continue to topic ${topic + 1}` : 'Go to the final quiz'}</Button>
      </div>
    </Card>
  )
}
