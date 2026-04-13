import { useState, useEffect, useCallback } from 'react'
import { api } from '../lib/api'
import { Goal, Domain } from '../lib/supabase'
import { Plus, Target, Flame, CheckCircle, XCircle, Loader2, TrendingUp } from 'lucide-react'

const DOMAINS: { value: Domain; label: string; emoji: string }[] = [
  { value: 'trading',  label: 'Trading',  emoji: '📈' },
  { value: 'health',   label: 'Health',   emoji: '❤️' },
  { value: 'fitness',  label: 'Fitness',  emoji: '💪' },
  { value: 'learning', label: 'Learning', emoji: '📚' },
  { value: 'finance',  label: 'Finance',  emoji: '💰' },
  { value: 'habits',   label: 'Habits',   emoji: '⚡' },
]

const domainColors: Record<Domain, string> = {
  trading:  'text-cyan border-cyan/30 bg-cyan/10',
  health:   'text-danger border-danger/30 bg-danger/10',
  fitness:  'text-warn border-warn/30 bg-warn/10',
  learning: 'text-accent-glow border-accent/30 bg-accent/10',
  finance:  'text-success border-success/30 bg-success/10',
  habits:   'text-purple-400 border-purple-500/30 bg-purple-500/10',
}

function GoalCard({ goal, onRefresh }: { goal: Goal; onRefresh: () => void }) {
  const [logging, setLogging] = useState(false)
  const todayCheck = goal.progress?.find(p => p.check_date === new Date().toISOString().slice(0, 10))
  const domColor = domainColors[goal.domain] || 'text-gray-400 border-border bg-bg-4'

  const logProgress = async (achieved: boolean) => {
    setLogging(true)
    try {
      await api.logGoalProgress(goal.id, achieved)
      onRefresh()
    } catch {}
    finally { setLogging(false) }
  }

  const daysLeft = Math.max(0, goal.target_days - (goal.achieved_days || 0))
  const pct = Math.min(100, goal.completion_pct || 0)

  return (
    <div className="card p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-mono mb-2 ${domColor}`}>
            <span>{DOMAINS.find(d => d.value === goal.domain)?.emoji}</span>
            {goal.domain}
          </div>
          <h3 className="font-display font-semibold text-white text-sm leading-snug">{goal.title}</h3>
          {goal.description && <p className="text-xs text-gray-500 mt-1">{goal.description}</p>}
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-mono text-2xl font-bold text-white">{Math.round(pct)}%</p>
          <p className="text-[10px] text-gray-600 font-mono">complete</p>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="h-2 bg-bg-4 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent to-accent-glow rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 font-mono mt-1">
          <span>{goal.achieved_days || 0} days done</span>
          <span>{daysLeft} days left</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex gap-3">
        <div className="flex-1 card-inner p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 mb-0.5">
            <Flame size={11} className="text-warn" />
            <p className="font-mono text-sm font-bold text-warn">{goal.current_streak}</p>
          </div>
          <p className="text-[10px] text-gray-600">streak</p>
        </div>
        <div className="flex-1 card-inner p-2.5 text-center">
          <p className="font-mono text-sm font-bold text-white mb-0.5">{goal.target_days}</p>
          <p className="text-[10px] text-gray-600">target days</p>
        </div>
        <div className="flex-1 card-inner p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 mb-0.5">
            <TrendingUp size={11} className="text-success" />
            <p className="font-mono text-sm font-bold text-success">{goal.best_streak}</p>
          </div>
          <p className="text-[10px] text-gray-600">best streak</p>
        </div>
      </div>

      {/* Recent 7-day mini calendar */}
      {goal.progress && goal.progress.length > 0 && (
        <div>
          <p className="label mb-2">Last 7 days</p>
          <div className="flex gap-1">
            {Array.from({ length: 7 }).map((_, i) => {
              const d = new Date(); d.setDate(d.getDate() - (6 - i))
              const dateStr = d.toISOString().slice(0, 10)
              const entry = goal.progress?.find(p => p.check_date === dateStr)
              return (
                <div key={i} title={dateStr}
                  className={`flex-1 h-6 rounded flex items-center justify-center text-[9px] font-mono ${
                    !entry ? 'bg-bg-4 text-gray-700' :
                    entry.achieved ? 'bg-success/20 text-success border border-success/30' :
                    'bg-danger/20 text-danger border border-danger/30'
                  }`}>
                  {!entry ? '–' : entry.achieved ? '✓' : '✗'}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Today's check-in */}
      <div className="pt-2 border-t border-border">
        {todayCheck ? (
          <div className={`flex items-center gap-2 text-sm ${todayCheck.achieved ? 'text-success' : 'text-danger'}`}>
            {todayCheck.achieved ? <CheckCircle size={15} /> : <XCircle size={15} />}
            <span>Today: {todayCheck.achieved ? 'Achieved ✅' : 'Missed ❌'}</span>
          </div>
        ) : (
          <div>
            <p className="text-xs text-gray-500 mb-2">Did you achieve this goal today?</p>
            <div className="flex gap-2">
              <button onClick={() => logProgress(true)} disabled={logging}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-success/30 bg-success/10 text-success text-xs font-medium hover:bg-success/20 transition-all">
                {logging ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />}
                Yes, achieved
              </button>
              <button onClick={() => logProgress(false)} disabled={logging}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs font-medium hover:bg-danger/20 transition-all">
                <XCircle size={12} />
                No, missed
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function GoalsPage() {
  const [goals, setGoals]       = useState<Goal[]>([])
  const [loading, setLoading]   = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState('')

  const [form, setForm] = useState({
    title: '', description: '', domain: 'habits' as Domain, target_days: 30, start_date: ''
  })

  const loadGoals = useCallback(async () => {
    try {
      const res = await api.getGoals()
      setGoals(res.goals || [])
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { loadGoals() }, [loadGoals])

  const createGoal = async () => {
    if (!form.title.trim()) return
    setSubmitting(true)
    try {
      await api.createGoal(form)
      setForm({ title: '', description: '', domain: 'habits', target_days: 30, start_date: '' })
      setShowForm(false)
      await loadGoals()
    } catch (e: any) { setError(e.message) }
    finally { setSubmitting(false) }
  }

  const active   = goals.filter(g => g.is_active)
  const inactive = goals.filter(g => !g.is_active)

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Goals</h1>
            <p className="text-gray-500 text-sm mt-0.5">{active.length} active goal{active.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus size={14} /> New Goal
          </button>
        </div>

        {error && <div className="card border-danger/30 bg-danger/5 p-4 mb-4"><p className="text-danger text-sm">{error}</p></div>}

        {/* Create form */}
        {showForm && (
          <div className="card p-5 mb-5 border-accent/20">
            <h3 className="font-display font-semibold text-white mb-4">Create New Goal</h3>
            <div className="space-y-3">
              <div>
                <label className="label block mb-1.5">Goal Title *</label>
                <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Maintain trading discipline for 30 days"
                  className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-white outline-none transition-colors" />
              </div>
              <div>
                <label className="label block mb-1.5">Description (optional)</label>
                <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What does success look like?"
                  className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-white outline-none transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label block mb-1.5">Domain</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DOMAINS.map(d => (
                      <button key={d.value} onClick={() => setForm(f => ({ ...f, domain: d.value }))}
                        className={`py-2 rounded-lg text-xs border transition-all flex flex-col items-center gap-0.5 ${
                          form.domain === d.value ? 'border-accent bg-accent-muted text-accent-glow' : 'border-border bg-bg-3 text-gray-500'
                        }`}>
                        <span>{d.emoji}</span><span>{d.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label block mb-1.5">Target Days</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[7, 14, 21, 30, 45, 60, 90].map(d => (
                      <button key={d} onClick={() => setForm(f => ({ ...f, target_days: d }))}
                        className={`px-2.5 py-1.5 rounded-lg text-xs border transition-all font-mono ${
                          form.target_days === d ? 'border-accent bg-accent-muted text-accent-glow' : 'border-border bg-bg-3 text-gray-500'
                        }`}>{d}d</button>
                    ))}
                  </div>
                  <input type="number" value={form.target_days}
                    onChange={e => setForm(f => ({ ...f, target_days: Number(e.target.value) }))}
                    className="w-full mt-2 bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2 text-sm text-white outline-none"
                    placeholder="Custom days" min={1} max={365} />
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={createGoal} disabled={submitting || !form.title.trim()}
                  className="btn-primary flex items-center gap-2">
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Target size={14} />}
                  Create Goal
                </button>
                <button onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={20} className="animate-spin text-gray-600" />
          </div>
        )}

        {/* Active goals */}
        {!loading && active.length === 0 && (
          <div className="card p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-accent-muted border border-accent/20 flex items-center justify-center mx-auto mb-4">
              <Target size={22} className="text-accent-glow" />
            </div>
            <p className="font-display font-semibold text-white mb-1">No goals yet</p>
            <p className="text-gray-500 text-sm">Create your first goal to start tracking consistency.</p>
          </div>
        )}

        {active.length > 0 && (
          <>
            <p className="label mb-3">Active Goals</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {active.map(goal => <GoalCard key={goal.id} goal={goal} onRefresh={loadGoals} />)}
            </div>
          </>
        )}

        {inactive.length > 0 && (
          <div className="mt-8">
            <p className="label mb-3">Completed / Paused</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {inactive.map(goal => <GoalCard key={goal.id} goal={goal} onRefresh={loadGoals} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
