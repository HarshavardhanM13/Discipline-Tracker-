import { Brain, LayoutDashboard, PenLine, Target, MessageSquare, BarChart3, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

type Page = 'dashboard' | 'log' | 'goals' | 'analytics' | 'ai'

interface Props { current: Page; onChange: (p: Page) => void }

const navItems = [
  { id: 'dashboard' as Page, label: 'Dashboard',  icon: LayoutDashboard },
  { id: 'log'       as Page, label: 'Daily Log',   icon: PenLine },
  { id: 'goals'     as Page, label: 'Goals',       icon: Target },
  { id: 'analytics' as Page, label: 'Analytics',   icon: BarChart3 },
  { id: 'ai'        as Page, label: 'AI Coach',    icon: MessageSquare },
]

export default function Sidebar({ current, onChange }: Props) {
  const { signOut, user } = useAuth()

  return (
    <aside className="w-56 min-h-screen bg-bg-2 border-r border-border flex flex-col">
      {/* Logo */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent-muted border border-accent/30 flex items-center justify-center">
            <Brain size={15} className="text-accent-glow" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-white leading-tight">Discipline</p>
            <p className="font-mono text-[10px] text-gray-600 leading-tight">TRACKER v1.0</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        <p className="label px-2 py-2">Navigation</p>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => onChange(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
              current === id
                ? 'bg-accent-muted text-accent-glow border border-accent/20 font-medium'
                : 'text-gray-500 hover:text-gray-200 hover:bg-bg-3'
            }`}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border">
        <div className="px-3 py-2 mb-1">
          <p className="text-xs text-gray-600 truncate">{user?.email}</p>
        </div>
        <button onClick={signOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 hover:text-danger hover:bg-danger/10 transition-all">
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
