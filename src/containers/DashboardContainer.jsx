import { useState, useEffect } from 'react'
import { useLesson } from '../hooks/useLesson'
import Sidebar    from '../components/layout/Sidebar'
import Topbar     from '../components/layout/Topbar'
import LessonModalContainer from './LessonModalContainer'
import MistakesPanel from '../components/pages/MistakesPanel'
import HomePanel         from '../components/pages/HomePanel'
import SubjectsPanel     from '../components/pages/SubjectsPanel'
import ProgressPanel     from '../components/pages/ProgressPanel'
import TasksPanel        from '../components/pages/TasksPanel'
import AchievementsPanel from '../components/pages/AchievementsPanel'


import { getMe, getSubjects, getProgress, getStats, getRecommendations, isLoggedIn } from '../api/api'
import styles from './DashboardContainer.module.css'

import ParentPanel from '../components/pages/ParentPanel'

const PANELS = {
  home:         HomePanel,
  subjects:     SubjectsPanel,
  progress:     ProgressPanel,
  tasks:        TasksPanel,
  achievements: AchievementsPanel,
  parent:       ParentPanel,
  mistakes:     MistakesPanel,
}

export default function DashboardContainer() {
  const [activePage, setActivePage] = useState(
  localStorage.getItem('activePage') || 'home'
)
  const lessonState = useLesson()

  const [user,     setUser]     = useState(null)
  const [subjects, setSubjects] = useState([])
  const [progress, setProgress] = useState([])
  const [stats,    setStats]    = useState(null)
  const [recs,     setRecs]     = useState([])
  const [loading,  setLoading]  = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!isLoggedIn()) { window.location.href = '/login'; return }
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    const [u, s, p, st, r] = await Promise.all([
      getMe(), getSubjects(), getProgress(), getStats(), getRecommendations()
    ])
    setUser(u)
    if (u?.role === 'parent') setActivePage('parent')
    setSubjects(s)
    setProgress(p)
    setStats(st)
    setRecs(r)
    setLoading(false)
    setRefreshKey(k => k + 1)
  }

  const ActivePanel = PANELS[activePage] ?? HomePanel

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center',
      alignItems:'center', height:'100vh', fontSize:'1.2rem', color:'#91D9F2' }}>
      ⏳ Загрузка...
    </div>
  )

  return (
    <div className={styles.layout}>
      <Sidebar 
          activePage={activePage} 
          onNavigate={(page) => { 
            setActivePage(page)
            localStorage.setItem('activePage', page)
          }} 
          user={user} 
          streak={user?.streak_days || 0} 
        />

      <div className={styles.main}>
        <Topbar
            name={user?.first_name || user?.username || 'Ученик'}
            streak={user?.streak_days || 0}
            xp={user?.xp || 0}
            user={user}
          />
        <div className={styles.content}>
          <ActivePanel
            onOpenLesson={lessonState.open}
            subjects={subjects}
            progress={progress}
            stats={stats}
            recommendations={recs}
            user={user}
            onRefresh={refreshKey}
          />
        </div>
      </div>

    <LessonModalContainer lessonState={lessonState} onComplete={loadAll} />    </div>
  )
}