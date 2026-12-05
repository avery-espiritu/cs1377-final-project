import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { diagnosticQuestions, recallQuestions } from './quizQuestions.ts'

import { ready } from './firebase.ts';
ready.then((c) => console.log('signed in as', c.user.uid));

const material = [
  { title: 'Causes of War', lesson: 'In 1932, emus moving through Western Australia entered agricultural districts, damaging wheat crops and fences. Farmers appealed to the government for help.', takeaway: 'Crop damage led farmers to request government assistance.' },
  { title: 'War Tactics', lesson: 'The government sent soldiers equipped with Lewis guns. The emus scattered into smaller groups when approached, making them difficult to target.', takeaway: 'The birds’ tendency to scatter made the operation ineffective.' },
  { title: 'Outcome', lesson: 'The military operation ended without bringing the emu problem under control. Farmers continued to seek ways to protect their crops.', takeaway: 'The operation did not resolve the crop damage problem.' },
]
const topics = material.map(item => item.title)
const asset = '/assets/'
const opsz = { fontVariationSettings: '"opsz" 14' }

function Art({ file, className = '' }: { file: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span aria-hidden className={className}>—</span> :
    <img alt="" src={asset + file} className={className} onError={() => setFailed(true)} />
}

function Badges({ inner, xpMode, xp }: { inner: boolean; xpMode: boolean; xp: number }) {
  return <header className={`flex pt-[calc(27*var(--u))] ${inner ? 'gap-[calc(48*var(--u))] pl-[calc(24*var(--u))]' : 'gap-[calc(24*var(--u))] pl-[calc(34*var(--u))]'}`}>
    {(xpMode ? ['Version: XP', `XP: ${xp}`] : ['Standard']).map(label => <div key={label} className="relative grid h-[calc(36*var(--u))] w-[calc(129*var(--u))] place-items-center font-badge text-[calc(20*var(--u))] font-medium text-black">
      <Art file="4e80e.svg" className="absolute inset-0" />
      <span className="relative">{label}</span>
    </div>)}
  </header>
}

function Quiz({ post, onFinish }: { post: boolean; onFinish: (score: number | null) => void }) {
  const [answers, setAnswers] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const prompt = useRef<HTMLLegendElement>(null)
  const questions = post ? recallQuestions : diagnosticQuestions
  const item = questions[answers.length]
  useEffect(() => { prompt.current?.focus() }, [answers.length])
  return <main className="px-[calc(18*var(--u))] pb-6 font-copy font-medium" style={opsz}>
    <a href="#overview" className="mt-[calc(63*var(--u))] inline-flex min-h-11 w-full max-w-[calc(356*var(--u))] items-center justify-center gap-3 rounded-[calc(20*var(--u))] border border-[#afaeae] bg-[#f8f8f7] text-[calc(30*var(--u))] md:h-[calc(64*var(--u))]"><Art file="da008.svg" className="rotate-180" />Back to Overview</a>
    <h1 className="mt-[calc(20*var(--u))] text-center font-heading text-[calc(75*var(--u))] leading-none font-bold md:-translate-x-[calc(33*var(--u))]">{post ? 'Recall Test' : 'Diagnostic Test'}</h1>
    <form className="mx-auto mt-2 flex min-h-[calc(672*var(--u))] max-w-[calc(978*var(--u))] flex-col rounded-[calc(29*var(--u))] border border-black p-4 md:p-[calc(20*var(--u))]" onSubmit={event => {
      event.preventDefault()
      if (selected === null) return
      const next = [...answers, selected]
      if (next.length === questions.length) onFinish(questions.every(({ correct, options }) => correct !== null && Number.isInteger(correct) && correct >= 0 && correct < options.length)
        ? next.filter((answer, index) => answer === questions[index].correct).length
        : null)
      else { setAnswers(next); setSelected(null) }
    }}>
      <div className="p-2 sm:p-6">
        <p className="mb-4 text-sm">Question {answers.length + 1} of {questions.length}</p>
        <fieldset>
          <legend tabIndex={-1} ref={prompt} className="mb-5 font-heading text-[max(24px,calc(42*var(--u)))] leading-tight font-bold">{item.question}</legend>
          <div className="grid gap-3">
            {item.options.map((option, index) => <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#afaeae] px-4 py-2 text-base has-checked:border-ink has-checked:bg-[#edeff6] has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name="answer" checked={selected === index} onChange={() => setSelected(index)} className="accent-ink" />{option}
            </label>)}
          </div>
        </fieldset>
      </div>
      <button type="submit" disabled={selected === null} className="mt-auto min-h-11 w-full max-w-[calc(260*var(--u))] self-end rounded-[calc(20*var(--u))] border border-black bg-ink px-3 text-[max(14px,calc(24*var(--u)))] text-[#f8f8f7] disabled:opacity-60">{answers.length === questions.length - 1 ? 'Submit Test' : 'Next Question'}</button>
    </form>
  </main>
}

export default function App() {
  const [route, setRoute] = useState(() => location.hash)
  const [stage, setStage] = useState<'pre' | 'lesson' | 'post' | 'done'>('pre')
  // Replace this initializer with study assignment when it is ready.
  const [xpMode] = useState(() => new URLSearchParams(location.search).get('condition') !== 'standard')
  const [pre, setPre] = useState<number | null>(null)
  const [post, setPost] = useState<number | null>(null)
  const [topic, setTopic] = useState(0)
  const lesson = stage === 'lesson' && route === '#lesson'
  const quiz = (stage === 'pre' || stage === 'post') && route === '#quiz'
  const target = stage === 'lesson' ? '#lesson' : stage === 'done' ? '#overview' : '#quiz'
  const action = { pre: 'Start Diagnostic Test', lesson: 'Continue Lesson', post: 'Start Recall Test', done: 'Study Complete' }[stage]
  const xp = (stage === 'post' || stage === 'done' ? 3 : 0) + (stage === 'done' ? 3 : 0)
  const heading = useRef<HTMLHeadingElement>(null)
  const start = useRef<HTMLAnchorElement>(null)
  const initial = useRef(true)
  useEffect(() => {
    const sync = () => setRoute(location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (initial.current) { initial.current = false; return }
    window.scrollTo(0, 0)
    if (lesson) heading.current?.focus()
    else if (!quiz) start.current?.focus()
  }, [lesson, quiz, stage])

  return <div className="mx-auto min-h-dvh max-w-[1512px] bg-white text-ink [--u:clamp(.7px,.06614vw,1px)] md:[--u:min(.06614vw,1px)]">
    <Badges inner={lesson || quiz} xpMode={xpMode} xp={xp} />
    {quiz ? <Quiz key={stage} post={stage === 'post'} onFinish={score => {
      if (stage === 'pre') { setPre(score); setStage('lesson'); location.hash = 'lesson' }
      else { setPost(score); setStage('done'); location.hash = 'overview' }
    }} /> : lesson ? <main className="px-[calc(31*var(--u))] pb-4">
      <a href="#overview" style={opsz} className="mt-[calc(46*var(--u))] inline-flex min-h-11 w-full max-w-[calc(356*var(--u))] items-center justify-center rounded-[calc(20*var(--u))] border border-[#afaeae] bg-[#f8f8f7] font-copy font-medium text-[calc(30*var(--u))] md:h-[calc(64*var(--u))]">Back to Overview</a>
      <h1 ref={heading} tabIndex={-1} className="mt-[calc(31*var(--u))] font-heading text-[calc(75*var(--u))] leading-none font-bold">Guided Lesson</h1>
      <div className="mt-[calc(32*var(--u))] grid gap-[calc(41*var(--u))] md:ml-[calc(14*var(--u))] md:w-[90.9%] md:grid-cols-[413fr_864fr]">
        <nav aria-label="Lesson topics" className="grid self-start gap-[calc(21*var(--u))] rounded-[calc(19*var(--u))] border border-black p-[calc(7*var(--u))] md:mt-[calc(14*var(--u))] md:py-[calc(13*var(--u))]">
          {topics.map((name, index) => <button key={name} aria-current={topic === index ? 'step' : undefined} onClick={() => setTopic(index)} style={opsz} className={`min-h-11 cursor-pointer rounded-[calc(20*var(--u))] px-[calc(22*var(--u))] text-left font-copy font-medium text-[max(14px,calc(20*var(--u)))] transition-colors ${topic === index ? 'bg-[#b4b4eb]' : 'hover:bg-[#edeff6] focus-visible:bg-[#edeff6]'}`}>
            <span className="mr-[calc(18*var(--u))]">0{index + 1}</span>{name}
          </button>)}
        </nav>
        <section aria-label={topics[topic]} className="flex min-h-[calc(556*var(--u))] flex-col rounded-[calc(29*var(--u))] border border-black px-[calc(26*var(--u))] pt-[calc(26*var(--u))] pb-[calc(21*var(--u))]">
          <h2 className="font-heading text-[calc(50*var(--u))] font-bold">Lesson Content</h2>
          <p style={opsz} className="mb-5 font-copy text-[max(16px,calc(28*var(--u)))]">{material[topic].lesson}</p>
          <aside style={opsz} className="mt-auto min-h-[calc(136*var(--u))] rounded-[calc(20*var(--u))] border border-black bg-[#fffcd2] px-[calc(31*var(--u))] py-[calc(20*var(--u))] md:w-[86%]"><h3 className="font-strong text-[calc(36*var(--u))] font-semibold text-[#80601e]">Key Takeaways</h3><p className="font-copy text-base">{material[topic].takeaway}</p></aside>
        </section>
      </div>
      <footer style={opsz} className="mt-[calc(15*var(--u))] flex justify-between gap-4 font-strong font-semibold text-[calc(36*var(--u))]">
        <button onClick={() => { if (topic === 0) location.hash = 'overview'; else setTopic(topic - 1) }} className="h-[calc(84*var(--u))] w-[calc(218*var(--u))] cursor-pointer rounded-[calc(20*var(--u))] border border-black text-black">Previous</button>
        <button onClick={() => { if (topic < topics.length - 1) setTopic(topic + 1); else { setStage('post'); location.hash = 'quiz' } }} className="min-h-11 min-w-[calc(218*var(--u))] cursor-pointer rounded-[calc(20*var(--u))] border border-black bg-ink px-3 text-[#f8f8f7]">{topic === topics.length - 1 ? 'Start Recall Test' : 'Next'}</button>
      </footer>
    </main> : <main className="mx-auto mt-12 max-w-[calc(999*var(--u))] px-4 pb-12 md:mt-[calc(107*var(--u))] md:translate-x-[calc(8*var(--u))] md:px-0">
      <section aria-label="Lesson overview" className="mx-auto flex min-h-[calc(388*var(--u))] max-w-[calc(963*var(--u))] flex-col rounded-[calc(42*var(--u))] bg-[#c4cde9] px-[calc(15*var(--u))] pt-[calc(107*var(--u))] pb-[calc(27*var(--u))]">
        <ol className="relative grid grid-cols-3 gap-2 text-center font-heading text-[calc(27*var(--u))] font-bold">
          {['Diagnostic', 'Learn', 'Recall'].map((step, index) => <li style={{ "--figma-make-local-effect-type": "DROP_SHADOW", boxShadow: "rgba(0, 0, 0, 0.25) 0px 4px 4px 0px", color: "var(--color-black)" } as CSSProperties} key={step} className="grid justify-items-center gap-[calc(16*var(--u))]">
            <div className="h-[calc(87*var(--u))]" />
            {step}
            {index < 2 && <Art file="4761e.svg" className="absolute top-[calc(48*var(--u))] left-[78%] w-[44%]" />}
          </li>)}
        </ol>
        {stage === 'done' ? <p role="status" className="mt-auto self-center font-copy text-base">Complete · Diagnostic: {pre === null ? 'Not scored' : `${pre}/${diagnosticQuestions.length}`} · Recall: {post === null ? 'Not scored' : `${post}/${recallQuestions.length}`}</p> : <a ref={start} href={target} className="mt-auto inline-flex min-h-11 w-full max-w-[calc(310*var(--u))] items-center justify-center self-end rounded-[calc(20*var(--u))] bg-ink px-2 text-center font-heading text-[calc(27*var(--u))] font-bold text-[#c4cde9] md:h-[calc(50*var(--u))]">{action}</a>}
      </section>
      <div className="mt-[calc(76*var(--u))] grid gap-5 md:grid-cols-[451fr_409fr] md:gap-[calc(139*var(--u))]">
        <section className="min-h-[calc(268*var(--u))] rounded-[calc(37*var(--u))] bg-[#edeff6] px-5 pt-[calc(35*var(--u))] pb-5">
          <h2 className="text-center font-heading text-[calc(37*var(--u))] font-bold">Topics to Master</h2>
          <ul style={opsz} className="mx-auto w-fit list-disc pl-6 font-regular text-[calc(37*var(--u))] leading-[1.28] text-black">{['Causes of War', 'War Tactics', 'Outcome'].map(name => <li key={name}>{name}</li>)}</ul>
        </section>
        <section className={`flex min-h-[calc(268*var(--u))] flex-col rounded-[calc(37*var(--u))] border-[3px] px-[calc(34*var(--u))] pt-[calc(35*var(--u))] pb-[calc(38*var(--u))] ${xpMode ? 'border-[#ffce09] bg-[#fffcd2]' : 'border-[#edeff6] bg-[#edeff6]'}`}>
          <h2 className="text-center font-heading text-[calc(37*var(--u))] font-bold">{xpMode ? 'GOAL: XP' : 'Lesson Plan'}</h2>
          <p style={opsz} className="font-copy font-medium text-[max(14px,calc(20*var(--u)))] leading-[1.3]">{xpMode ? 'Earn 6 XP by completing the lesson and recall test.' : 'Take the diagnostic test, study the lesson, then take the recall test.'}</p>
          {stage !== 'done' && <a href={target} style={opsz} className={`mt-auto inline-flex min-h-11 w-[86%] items-center justify-center self-center rounded-[calc(20*var(--u))] border px-2 text-center font-copy font-medium text-[max(14px,calc(20*var(--u)))] text-black ${xpMode ? 'border-[#ffce09] bg-[#fdfcec]' : 'border-[#afaeae] bg-white'}`}>Let’s get to work!</a>}
        </section>
      </div>
    </main>}
  </div>
}
