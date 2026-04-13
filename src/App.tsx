import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import AuthPage from './pages/AuthPage'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/DashboardPage'
import DailyLogPage from './pages/DailyLogPage'
import GoalsPage from './pages/GoalsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import AICoachPage from './pages/AICoachPage'
import { Loader2 } from 'lucide-react'

type Page = 'dashboard' | 'log' | 'goals' | 'analytics' | 'ai'

export default function App() {
  const { user, loading } = useAuth()
  const [page, setPage]   = useState<Page>('dashboard')

  if (loading) return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-accent" />
    </div>
  )

  if (!user) return <AuthPage />

  const pages: Record<Page, React.ReactNode> = {
    dashboard: <DashboardPage />,
    log:       <DailyLogPage />,
    goals:     <GoalsPage />,
    analytics: <AnalyticsPage />,
    ai:        <AICoachPage />,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar current={page} onChange={setPage} />
      <main className="flex-1 flex overflow-hidden">
        {pages[page]}
      </main>
    </div>
  )
}
