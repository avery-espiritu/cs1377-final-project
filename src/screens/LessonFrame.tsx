import type { ReactNode } from 'react'
import { LessonLayout } from '../components/LessonLayout.tsx'
import { QUIZ } from '../content/lessonQuiz.ts'
import { TOPICS } from '../content/topics.ts'
import { useGame } from '../game/useGame.ts'
import { isTopicComplete, isTopicUnlocked, lessonProgress, lessonScreen, topicScore } from '../study/progress.ts'
import { useStudy } from '../study/StudyProvider.tsx'
import type { LessonView, TopicNumber } from '../study/types.ts'

/** Lesson outline and game sidebar around the read, quiz and results screens. */
export function LessonFrame({ topic, view, children }: { topic: TopicNumber; view: LessonView; children: ReactNode }) {
  const { state, goTo } = useStudy()
  const { Sidebar } = useGame()
  const topicAt = (index: number) => (index + 1) as TopicNumber

  return (
    <LessonLayout
      items={TOPICS.map((content, index) => {
        const complete = isTopicComplete(state, topicAt(index))
        return {
          title: content.nav,
          completed: complete,
          locked: !isTopicUnlocked(state, topicAt(index)),
          quizLabel: complete ? `Quiz ${topicScore(state, topicAt(index))}/${QUIZ[index].length}` : undefined,
        }
      })}
      current={{ topic: topic - 1, view: view === 'read' ? 'read' : 'quiz' }}
      progress={lessonProgress(state)}
      onRead={index => goTo(lessonScreen('read', topicAt(index)))}
      onQuiz={index => goTo(lessonScreen('quiz', topicAt(index)))}
      sidebarExtra={<Sidebar />}
    >
      {children}
    </LessonLayout>
  )
}
