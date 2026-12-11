import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { useGame } from '../game/useGame.ts'
import { isTopicComplete, lessonScreen } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { TopicNumber } from '../study/types.ts'

export function ReadPage({ topic }: { topic: TopicNumber }) {
  const { state, goTo } = useStudy()
  const { ReadingTimer } = useGame()
  const content = TOPICS[topic - 1]
  const complete = isTopicComplete(state, topic)

  return (
    <>
      {ReadingTimer && <ReadingTimer topic={topic} />}
      <Card as="article" width="full" padding="lg">
        <Eyebrow>
          Topic {topic} of {TOPICS.length} | Read
        </Eyebrow>
        <h1 className="m-0 mb-6 font-serif text-[26px] leading-[1.15] font-bold sm:text-[34px]">{content.title}</h1>
        <div className="flex max-w-[700px] flex-col gap-5">
          {content.sections.map((section, index) => (
            <section key={section.heading ?? index}>
              {section.heading && <h2 className="m-0 mb-2 font-serif text-[21px] font-bold">{section.heading}</h2>}
              <p className="m-0 text-base leading-[1.7] text-ink-body">{section.body}</p>
            </section>
          ))}
        </div>
        <figure className="my-7">
          <img src={content.img.src} alt={content.img.alt} className="max-h-[420px] w-full rounded-xl border border-card-border object-cover" />
          <figcaption className="mt-2 text-sm text-muted">{content.img.alt}</figcaption>
        </figure>
        {content.quote && (
          <figure className="m-0 mb-7 rounded-xl bg-ink px-5 py-5 text-surface sm:px-7 sm:py-6">
            <blockquote className="m-0 mb-2.5 font-serif text-lg leading-[1.4] sm:text-xl">“{content.quote}”</blockquote>
            <figcaption className="text-sm text-on-dark-muted">
              {content.quoteUrl ? (
                <a href={content.quoteUrl} target="_blank" rel="noreferrer" className="text-inherit underline decoration-on-dark-muted/50 underline-offset-2 hover:decoration-surface">
                  {content.quoteBy}
                </a>
              ) : (
                content.quoteBy
              )}
            </figcaption>
          </figure>
        )}
        <div className="rounded-xl border border-card-border px-5 py-[18px]">
          <h2 className="m-0 mb-2 text-[15px] font-bold">Key terms</h2>
          <dl className="m-0 flex flex-col gap-2">
            {content.terms.map(term => (
              <div key={term.term}>
                <dt className="font-semibold">{term.term}</dt>
                <dd className="m-0 text-sm text-ink-secondary">{term.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">Next: {QUIZ[topic - 1].length} questions on this topic</span>
        <Button onClick={() => goTo(lessonScreen('quiz', topic))} className="w-full sm:w-auto">{complete ? 'See your quiz results' : 'I’m ready for the quiz'}</Button>
      </div>
    </>
  )
}
