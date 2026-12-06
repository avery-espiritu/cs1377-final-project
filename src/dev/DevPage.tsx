import { useState } from 'react'
import type { ReactNode } from 'react'
import { AnswerOption, LETTERS } from '../components/AnswerOption.tsx'
import type { AnswerState } from '../components/AnswerOption.tsx'
import { Button } from '../components/Button.tsx'
import { Card as BaseCard } from '../components/Card.tsx'
import { ChoiceButton } from '../components/ChoiceButton.tsx'
import { Feedback } from '../components/Feedback.tsx'
import { Header } from '../components/Header.tsx'
import { LessonLayout } from '../components/LessonLayout.tsx'
import type { LessonView } from '../components/LessonLayout.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { STEPS, Stepper } from '../components/Stepper.tsx'
import { GOALS } from '../content/goals.ts'
import { QUIZ } from '../content/lessonQuiz.ts'
import { CONTROL_SURVEY, LEADERBOARD_SURVEY, QUESTS_SURVEY, SHARED_SURVEY, TIMED_SURVEY } from '../content/survey.ts'
import type { SurveyItem } from '../content/survey.ts'
import { POST_ORDER, TEST } from '../content/test.ts'
import { TOPICS } from '../content/topics.ts'
import type { LessonQuestion, Question } from '../content/types.ts'

const sources: { label: string; questions: (Question | LessonQuestion)[]; hint?: string }[] = [
  { label: 'Pre-quiz', questions: TEST, hint: 'It’s fine not to know these. Pick your best guess.' },
  { label: 'Final quiz', questions: POST_ORDER.map(index => TEST[index]), hint: 'Answer from what you learned. There’s no time limit.' },
  ...TOPICS.map((topic, index) => ({ label: `Topic ${index + 1} quiz`, questions: QUIZ[index] })),
]

const surveySets: [string, SurveyItem[]][] = [
  ['Shared', SHARED_SURVEY],
  ['Control', CONTROL_SURVEY],
  ['Leaderboard', LEADERBOARD_SURVEY],
  ['Quests', QUESTS_SURVEY],
  ['Timed', TIMED_SURVEY],
]

const answerStates: AnswerState[] = ['idle', 'selected', 'correct', 'incorrect', 'disabled']

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="m-0 border-b border-line pb-2 font-serif text-2xl font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Slot({ name }: { name: string }) {
  return <div className="rounded-xl border-[1.5px] border-dashed border-placeholder px-3 py-2 text-[13px] text-muted">{name} slot</div>
}

function Card({ children }: { children: ReactNode }) {
  return (
    <BaseCard as="div" width="full">
      {children}
    </BaseCard>
  )
}

export default function DevPage() {
  const [step, setStep] = useState(2)
  const [showChipSlot, setShowChipSlot] = useState(true)
  const [sourceIndex, setSourceIndex] = useState(0)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [lessonView, setLessonView] = useState<LessonView>({ topic: 1, view: 'read' })

  const source = sources[sourceIndex]
  const question = source.questions[questionIndex]
  const explanation = 'explanation' in question ? question.explanation : null
  const goTo = (nextSource: number, nextQuestion: number) => {
    setSourceIndex(nextSource)
    setQuestionIndex(nextQuestion)
    setSelected(null)
    setRevealed(false)
  }

  return (
    <div className="min-h-dvh">
      <Header step={step} gameChip={showChipSlot ? <Slot name="gameChip" /> : undefined} />
      <main className="mx-auto flex max-w-[1180px] flex-col gap-12 px-6 pt-8 pb-16">
        <p className="m-0 rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary-dark">
          Temporary component gallery. Only served by <code>npm run dev</code> at <code>/dev</code>. The study itself is at <code>/</code>, with a jump-to-screen menu at the bottom of the page.
        </p>

        <Section title="Button and ChoiceButton">
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button disabled>Disabled</Button>
              <Button variant="welcome">Begin</Button>
              <Button variant="welcome" disabled>
                Begin
              </Button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <ChoiceButton selected onClick={() => {}}>
                Yes
              </ChoiceButton>
              <ChoiceButton selected={false} onClick={() => {}}>
                No
              </ChoiceButton>
              <ChoiceButton square selected={false} onClick={() => {}}>
                3
              </ChoiceButton>
              <ChoiceButton square selected onClick={() => {}}>
                4
              </ChoiceButton>
            </div>
          </Card>
        </Section>

        <Section title="Header">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Step</span>
            {[...STEPS, 'All done'].map((label, index) => (
              <ChoiceButton key={label} selected={step === index} onClick={() => setStep(index)}>
                {label}
              </ChoiceButton>
            ))}
            <ChoiceButton selected={showChipSlot} onClick={() => setShowChipSlot(!showChipSlot)}>
              Show gameChip slot
            </ChoiceButton>
          </div>
          <p className="m-0 text-sm text-muted">The header at the top of this page is the live component.</p>
        </Section>

        <Section title="Stepper">
          <div className="flex flex-col gap-3 rounded-2xl border border-card-border bg-white p-4">
            {[...STEPS.keys(), STEPS.length].map(index => (
              <Stepper key={index} current={index} />
            ))}
          </div>
        </Section>

        <Section title="ProgressBar">
          <Card>
            <div className="flex flex-col gap-6">
              <ProgressBar value={3 / 7} size="sm" />
              <ProgressBar value={0.5} label="Lesson progress | 50%" />
            </div>
          </Card>
        </Section>

        <Section title="AnswerOption">
          <Card>
            <div className="flex flex-col gap-2.5">
              {answerStates.map((state, index) => (
                <AnswerOption key={state} index={index % 4} text={`${TEST[0].options[index % 4]} (${state})`} state={state} onClick={() => {}} />
              ))}
            </div>
          </Card>
        </Section>

        <Section title="QuestionCard + Feedback">
          <div className="flex flex-wrap items-center gap-2">
            {sources.map((item, index) => (
              <ChoiceButton key={item.label} selected={sourceIndex === index} onClick={() => goTo(index, 0)}>
                {item.label}
              </ChoiceButton>
            ))}
          </div>
          <Card>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
              <p className="m-0 text-[13px] font-semibold tracking-[0.06em] text-primary uppercase">{source.label}</p>
              <span className="text-sm text-muted">
                Question {questionIndex + 1} of {source.questions.length} | <code>{question.id}</code>
              </span>
            </div>
            <div className="mb-6">
              <ProgressBar value={(questionIndex + 1) / source.questions.length} size="sm" />
            </div>
            <QuestionCard
              question={question.question}
              options={question.options}
              selected={selected}
              onSelect={setSelected}
              correct={question.correct}
              revealed={revealed}
              hint={source.hint}
              size={source.hint ? 'lg' : 'md'}
            />
            {revealed && explanation !== null && (
              <div className="mt-5">
                <Feedback
                  kind={selected === question.correct ? 'correct' : selected === null ? 'skipped' : 'incorrect'}
                  answer={selected === question.correct ? undefined : `${LETTERS[question.correct]}: ${question.options[question.correct]}`}
                  explanation={explanation}
                />
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-between gap-2">
              <ChoiceButton selected={revealed} onClick={() => setRevealed(!revealed)}>
                Reveal answer
              </ChoiceButton>
              <div className="flex gap-2">
                <Button variant="secondary" disabled={questionIndex === 0} onClick={() => goTo(sourceIndex, questionIndex - 1)}>
                  Previous
                </Button>
                <Button disabled={questionIndex === source.questions.length - 1} onClick={() => goTo(sourceIndex, questionIndex + 1)}>
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </Section>

        <Section title="Feedback">
          <Feedback kind="correct" explanation={QUIZ[0][0].explanation} badge={<Slot name="badge" />} />
          <Feedback kind="incorrect" answer={`${LETTERS[QUIZ[2][1].correct]}: ${QUIZ[2][1].options[QUIZ[2][1].correct]}`} explanation={QUIZ[2][1].explanation} />
          <Feedback kind="skipped" answer={`${LETTERS[QUIZ[1][1].correct]}: ${QUIZ[1][1].options[QUIZ[1][1].correct]}`} explanation={QUIZ[1][1].explanation} />
        </Section>

        <Section title="LessonLayout">
          <p className="m-0 text-sm text-muted">Topic 1 is done, topic 2 is in progress, topic 3 is locked. Read and Quiz buttons switch the highlighted view.</p>
          <LessonLayout
            items={TOPICS.map((topic, index) => ({
              title: topic.nav,
              completed: index === 0,
              locked: index === 2,
              quizLabel: index === 0 ? `Quiz 3/${QUIZ[0].length}` : undefined,
            }))}
            current={lessonView}
            progress={lessonView.view === 'quiz' ? 3 / 6 : 2 / 6}
            onRead={topic => setLessonView({ topic, view: 'read' })}
            onQuiz={topic => setLessonView({ topic, view: 'quiz' })}
            sidebarExtra={<Slot name="sidebarExtra" />}
          >
            <article className="rounded-2xl border border-card-border bg-white p-10">
              <p className="m-0 mb-1.5 text-[13px] font-semibold tracking-[0.06em] text-primary uppercase">
                Topic {lessonView.topic + 1} of 3 | {lessonView.view === 'read' ? 'Read' : 'Quiz'}
              </p>
              <h1 className="m-0 mb-3 font-serif text-[34px] leading-[1.15] font-bold">{TOPICS[lessonView.topic].title}</h1>
              <p className="m-0 max-w-[680px] text-base leading-[1.7] text-ink-body">{TOPICS[lessonView.topic].sections[0]?.body}</p>
            </article>
          </LessonLayout>
        </Section>

        <Section title="Other content">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h3 className="m-0 mb-3 font-serif text-xl font-bold">GOALS</h3>
              <ul className="m-0 flex flex-col gap-2 pl-5">
                {GOALS.map(goal => (
                  <li key={goal.id}>
                    <strong>{goal.name}</strong>{' '}
                    <code className="text-muted">{goal.id}</code> | <span className="capitalize text-muted">{goal.difficulty}</span>
                    <div className="text-sm text-ink-secondary">{goal.desc}</div>
                    <div className="text-[13px] font-semibold text-quests-ink">Badge: {goal.badge}</div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="m-0 mb-3 font-serif text-xl font-bold">SURVEY</h3>
              {surveySets.map(([name, items]) => (
                <div key={name} className="mb-3">
                  <div className="text-[13px] font-semibold text-muted uppercase">{name}</div>
                  <ul className="m-0 flex flex-col gap-1 pl-5">
                    {items.map(item => (
                      <li key={item.id}>
                        {item.text} <code className="text-muted">{item.id}</code> <span className="text-[13px] text-muted">{item.kind}{item.required ? '' : ', optional'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Card>
          </div>
        </Section>
      </main>
    </div>
  )
}
