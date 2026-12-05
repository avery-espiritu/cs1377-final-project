import { Button } from '../components/Button.tsx'
import { Card, Eyebrow } from '../components/Card.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { isTopicComplete, lessonScreen } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { TopicNumber } from '../study/types.ts'

export function ReadPage({ topic }: { topic: TopicNumber }) {
  const { state, goTo } = useStudy()
  const content = TOPICS[topic - 1]
  const complete = isTopicComplete(state, topic)

  return (
    <>
      <Card as="article" width="full" padding="lg">
        <Eyebrow>
          Topic {topic} of {TOPICS.length} · Read
        </Eyebrow>
        <h1 className="m-0 mb-3 font-serif text-[34px] leading-[1.15] font-bold">{content.title}</h1>
        <p className="m-0 mb-6 max-w-[680px] text-lg text-ink-secondary">{content.lede}</p>
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {content.stats.map(stat => (
            <div key={stat.label} className="rounded-xl bg-surface p-4">
              <div className="font-serif text-[26px] font-bold text-primary-dark">{stat.value}</div>
              <div className="text-sm text-ink-secondary">{stat.label}</div>
            </div>
          ))}
        </div>
        <div className="flex max-w-[700px] flex-col gap-6">
          {content.sections.map(section => (
            <section key={section.heading}>
              <h2 className="m-0 mb-2 font-serif text-[21px] font-bold">{section.heading}</h2>
              <p className="m-0 text-base leading-[1.7] text-ink-body">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="my-7 flex h-[220px] items-center justify-center rounded-xl border-[1.5px] border-dashed border-placeholder bg-surface p-4 text-center text-sm text-muted">[{content.img}]</div>
        {content.quote && (
          <figure className="m-0 mb-7 rounded-xl bg-ink px-7 py-6 text-surface">
            <blockquote className="m-0 mb-2.5 font-serif text-xl leading-[1.4]">“{content.quote}”</blockquote>
            <figcaption className="text-sm text-on-dark-muted">{content.quoteBy}</figcaption>
          </figure>
        )}
        <div className="flex flex-wrap gap-4">
          <div className="flex-[1_1_280px] rounded-xl bg-primary-tint px-5 py-[18px]">
            <h2 className="m-0 mb-2 text-[15px] font-bold text-primary-dark">Key takeaways</h2>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
              {content.takeaways.map(takeaway => (
                <li key={takeaway}>{takeaway}</li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_280px] rounded-xl border border-card-border px-5 py-[18px]">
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
        </div>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">Next: {QUIZ[topic - 1].length} questions on this topic</span>
        <Button onClick={() => goTo(lessonScreen('quiz', topic))}>{complete ? 'See your quiz results' : 'I’m ready for the quiz'}</Button>
      </div>
    </>
  )
}
