import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Analytics, Pattern } from '../lib/supabase'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { AlertTriangle, TrendingUp, Flame, Target, ChevronRight, Zap } from 'lucide-react'

const riskColor = { LOW: 'text-success', MEDIUM: 'text-warn', HIGH: 'text-danger' }
const riskBg    = { LOW: 'bg-success/10 border-success/20', MEDIUM: 'bg-warn/10 border-warn/20', HIGH: 'bg-danger/10 border-danger/20' }

function ScoreRing({ score }: { score: number }) {
  const r = 52; const circ = 2 * Math.PI * r
  const progress = circ - (score / 100) * circ
  const color = score >= 70 ? '#22c55e' : score >= 45 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="130" height="130" className="score-ring -rotate-90">
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={progress}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="font-mono font-bold text-3xl text-white">{Math.round(score)}</p>
        <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">score</p>
      </div>
    </div>
  )
}

function PatternCard({ p }: { p: Pattern }) {
  const colors = { HIGH: 'border-danger/30 bg-danger/5', MEDIUM: 'border-warn/30 bg-warn/5', LOW: 'border-success/30 bg-success/5' }
  const icons  = { HIGH: '🔴', MEDIUM: '🟡', LOW: '🟢' }
  return (
    <div className={`rounded-lg border px-4 py-3 ${colors[p.severity as keyof typeof colors] || colors.MEDIUM}`}>
      <p className="text-xs text-gray-300 leading-relaxed">
        <span className="mr-1">{icons[p.severity as keyof typeof icons] || '🟡'}</span>
        {p.message}
      </p>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-4 border border-border rounded-lg px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-accent-glow font-mono font-bold">{Math.round(payload[0].value)}</p>
    </div>
  )
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  useEffect(() => {
    api.getAnalytics().then(setAnalytics).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Loading your data…</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex-1 p-8">
      <div className="card p-6 border-danger/30 bg-danger/5 max-w-md">
        <p className="text-danger text-sm">{error}</p>
        <p className="text-gray-500 text-xs mt-2">Make sure your backend is running and configured.</p>
      </div>
    </div>
  )

  if (!analytics || analytics.total_entries === 0) return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-accent-muted border border-accent/20 flex items-center justify-center mx-auto mb-5">
          <Zap size={28} className="text-accent-glow" />
        </div>
        <h2 className="font-display text-xl font-bold text-white mb-2">No data yet</h2>
        <p className="text-gray-500 text-sm mb-5">Submit your first daily log to start tracking your discipline journey.</p>
        <div className="text-xs text-gray-600 font-mono">Go to Daily Log →</div>
      </div>
    </div>
  )

  const latestScore  = analytics.score_trend.at(-1)?.score ?? analytics.avg_score
  const latestRisk   = latestScore >= 70 ? 'LOW' : latestScore >= 45 ? 'MEDIUM' : 'HIGH' as 'LOW'|'MEDIUM'|'HIGH'
  const trendData    = analytics.score_trend.slice(-14).map(d => ({
    date: d.date.slice(5), score: d.score
  }))

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono font-bold ${riskBg[latestRisk]}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${latestRisk === 'LOW' ? 'bg-success' : latestRisk === 'MEDIUM' ? 'bg-warn' : 'bg-danger'}`} />
          <span className={riskColor[latestRisk]}>{latestRisk} RISK</span>
        </div>
      </div>

      {/* Top row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Score ring */}
        <div className="col-span-3 card p-5 flex flex-col items-center justify-center">
          <p className="label mb-4">Today's Score</p>
          <ScoreRing score={latestScore} />
          <p className="text-xs text-gray-500 mt-3 text-center">
            {latestScore >= 70 ? 'Excellent discipline' : latestScore >= 45 ? 'Moderate — push harder' : 'Critical — take action'}
          </p>
        </div>

        {/* Stats grid */}
        <div className="col-span-5 grid grid-cols-2 gap-3">
          {[
            { label: 'Avg Score (30d)', value: `${analytics.avg_score}`, icon: TrendingUp, color: 'text-accent-glow' },
            { label: 'Current Streak', value: `${analytics.current_streak}d`, icon: Flame, color: 'text-warn' },
            { label: 'Days Logged',    value: `${analytics.total_entries}`, icon: Target, color: 'text-cyan' },
            { label: 'Avg Sleep',      value: `${analytics.avg_sleep}h`, icon: AlertTriangle, color: 'text-success' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="label">{label}</p>
                <Icon size={13} className={color} />
              </div>
              <p className={`font-mono text-2xl font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Recent feedback */}
        <div className="col-span-4 card p-4 flex flex-col">
          <p className="label mb-3">Latest Feedback</p>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {(analytics.recent_feedback || []).slice(0, 3).map((f, i) => (
              <div key={i} className="card-inner p-3">
                <p className="text-xs text-gray-300 leading-relaxed">{f.message}</p>
                <p className="text-[10px] text-gray-600 mt-1 font-mono">{f.entry_date} · score {Math.round(f.score_snapshot)}</p>
              </div>
            ))}
            {(!analytics.recent_feedback || analytics.recent_feedback.length === 0) && (
              <p className="text-gray-600 text-xs">No feedback yet. Log your day to receive feedback.</p>
            )}
          </div>
        </div>
      </div>

      {/* Score trend chart */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-display font-semibold text-white">Discipline Score Trend</p>
          <p className="text-xs text-gray-500 font-mono">Last 14 days</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5}
              dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#818cf8', strokeWidth: 0 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Patterns + Flaw frequency */}
      <div className="grid grid-cols-2 gap-4">
        {/* Patterns */}
        <div className="card p-4">
          <p className="font-display font-semibold text-white mb-3 flex items-center gap-2">
            <AlertTriangle size={15} className="text-warn" /> Detected Patterns
          </p>
          <div className="space-y-2">
            {(analytics.patterns || []).length === 0 && (
              <p className="text-gray-600 text-xs">No negative patterns detected. Keep it up!</p>
            )}
            {(analytics.patterns || []).slice(0, 4).map((p, i) => (
              <PatternCard key={i} p={p} />
            ))}
          </div>
        </div>

        {/* Flaw frequency */}
        <div className="card p-4">
          <p className="font-display font-semibold text-white mb-3">Top Flaws (30d)</p>
          <div className="space-y-2.5">
            {Object.entries(analytics.flaw_frequency || {}).slice(0, 6).map(([flaw, count]) => {
              const max = Math.max(...Object.values(analytics.flaw_frequency))
              return (
                <div key={flaw}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400 capitalize">{flaw.replace(/_/g, ' ')}</span>
                    <span className="font-mono text-gray-500">{count}x</span>
                  </div>
                  <div className="h-1.5 bg-bg-4 rounded-full">
                    <div className="h-full bg-danger/60 rounded-full transition-all"
                      style={{ width: `${(count / max) * 100}%` }} />
                  </div>
                </div>
              )
            })}
            {Object.keys(analytics.flaw_frequency || {}).length === 0 && (
              <p className="text-gray-600 text-xs">No flaws logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
