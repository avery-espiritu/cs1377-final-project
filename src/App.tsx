import { lazy, Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { Header } from './components/Header.tsx'
import { useGame } from './game/useGame.ts'
import { AboutYou } from './screens/AboutYou.tsx'
import { Done } from './screens/Done.tsx'
import { FinalQuiz } from './screens/FinalQuiz.tsx'
import { GuessCount } from './screens/GuessCount.tsx'
import { LessonFrame } from './screens/LessonFrame.tsx'
import { PreQuiz } from './screens/PreQuiz.tsx'
import { QuizPage } from './screens/QuizPage.tsx'
import { ReadPage } from './screens/ReadPage.tsx'
import { Survey } from './screens/Survey.tsx'
import { TopicResults } from './screens/TopicResults.tsx'
import { useFocusOnChange } from './screens/useFocusOnChange.ts'
import { Welcome } from './screens/Welcome.tsx'
import { isLessonArea, stepFor } from './study/flow.ts'
import { parseLessonScreen } from './study/progress.ts'
import { StudyProvider, useStudy } from './study/StudyProvider.tsx'

const DevJump = import.meta.env.DEV ? lazy(() => import('./dev/DevJump.tsx')) : null

function CurrentScreen() {
  const { state } = useStudy()
  const game = useGame()
  const lesson = parseLessonScreen(state.screen)

  if (lesson) {
    const pages: Record<typeof lesson.view, ReactNode> = {
      read: <ReadPage topic={lesson.topic} />,
      quiz: <QuizPage key={state.screen} topic={lesson.topic} />,
      results: <TopicResults topic={lesson.topic} />,
    }
    return (
      <LessonFrame topic={lesson.topic} view={lesson.view}>
        {pages[lesson.view]}
      </LessonFrame>
    )
  }

  switch (state.screen) {
    case 'welcome':
      return <Welcome />
    case 'about':
      return <AboutYou />
    case 'pre':
      return <PreQuiz />
    case 'guess':
      return <GuessCount />
    case 'post':
      return <FinalQuiz />
    case 'survey':
      return <Survey />
    case 'done':
      return <Done />
  }
  const Extra = game.extraScreens.find(extra => extra.id === state.screen)?.Component
  return Extra ? <Extra /> : null
}

function StudyShell() {
  const { state, ready } = useStudy()
  const { HeaderChip } = useGame()
  const mainRef = useFocusOnChange<HTMLElement>(state.screen)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.screen])

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center text-muted">
        <p className="m-0">Loading…</p>
      </div>
    )
  }

  return (
    <div className="min-h-dvh">
      <Header step={stepFor(state.screen)} gameChip={isLessonArea(state.screen) ? <HeaderChip /> : undefined} />
      <main ref={mainRef} className="mx-auto max-w-[1180px] px-4 pt-5 pb-20 sm:px-6 sm:pt-8 sm:pb-16">
        <CurrentScreen />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <StudyProvider>
      <StudyShell />
      {DevJump && (
        <Suspense fallback={null}>
          <DevJump />
        </Suspense>
      )}
    </StudyProvider>
  )
}
