import { useState } from 'react'
import { useLesson } from '../hooks/useLesson'
import Sidebar    from '../components/layout/Sidebar'
import Topbar     from '../components/layout/Topbar'
import LessonModalContainer from './LessonModalContainer'

// Dashboard page panels
import HomePanel         from '../components/pages/HomePanel'
import SubjectsPanel     from '../components/pages/SubjectsPanel'
import ProgressPanel     from '../components/pages/ProgressPanel'
import TasksPanel        from '../components/pages/TasksPanel'
import AchievementsPanel from '../components/pages/AchievementsPanel'

import styles from './DashboardContainer.module.css'

const PANELS = {
  home:         HomePanel,
  subjects:     SubjectsPanel,
  progress:     ProgressPanel,
  tasks:        TasksPanel,
  achievements: AchievementsPanel,
}

/**
 * Container: DashboardContainer
 * Управляет активной страницей и состоянием урока.
 * Передаёт данные и колбэки в Presenter-компоненты.
 */
export default function DashboardContainer() {
  const [activePage, setActivePage] = useState('home')
  const lessonState = useLesson()

  const ActivePanel = PANELS[activePage] ?? HomePanel

  return (
    <div className={styles.layout}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} />

      <div className={styles.main}>
        <Topbar name="Алёша" streak={7} xp={1240} />
        <div className={styles.content}>
          <ActivePanel onOpenLesson={lessonState.open} />
        </div>
      </div>

      <LessonModalContainer lessonState={lessonState} />
    </div>
  )
}
