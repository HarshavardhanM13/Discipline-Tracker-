import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Analytics } from '../lib/supabase'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell, ReferenceLine
} from 'recharts'
import { TrendingUp, TrendingDown, Minus, Loader2 } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-4 border border-border rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="font-mono font-bold" style={{ color: p.color }}>{Math.round(p.value)}</p>
      ))}
    </div>
  )
}

function StatCard({ label, value, sub, trend }: { label: string; value: string | number; sub?: string; trend?: 'up' | 'down' | 'flat' }) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-gray-500'
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-1">
        <p className="label">{label}</p>
        {trend && <TrendIcon size={13} className={trendColor} />}
      </div>
      <p className="font-mono text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [history, setHistory]     = useState<any>(null)
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.getHistory(30)])
      .then(([a, h]) => { setAnalytics(a); setHistory(h) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 size={20} className="animate-spin text-gray-600" />
    </div>
  )

  if (!analytics) return (
    <div className="flex-1 p-8">
      <p className="text-gray-500">Could not load analytics.</p>
    </div>
  )

  const scoreTrend   = analytics.score_trend.slice(-30)
  const flawData     = Object.entries(analytics.flaw_frequency || {}).map(([name, count]) => ({ name: name.replace(/_/g,' '), count })).sort((a,b) => b.count - a.count)

  // Habit heatmap: last 35 days of exercise
  const heatmap = Array.from({ length: 35 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (34 - i))
    const dateStr = d.toISOString().slice(0, 10)
    const entry = history?.entries?.find((e: any) => e.entry_date === dateStr)
    return {
      date: dateStr,
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      score: entry?.discipline_score || 0,
      exercise: entry?.exercise_done || false,
      sleep: entry?.sleep_hours || 0,
      has_entry: !!entry
    }
  })

  // Weekly avg
  const weeklyData = Object.entries(analytics.weekly_scores || {}).map(([week, avg]) => ({ week, avg }))

  const avgTrend = scoreTrend.length >= 14
    ? scoreTrend.slice(-7).reduce((s, d) => s + d.score, 0) / 7 -
      scoreTrend.slice(-14, -7).reduce((s, d) => s + d.score, 0) / 7
    : 0

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Last 30 days behavioral data</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <StatCard label="Avg Score" value={analytics.avg_score} sub="30 day average"
          trend={avgTrend > 2 ? 'up' : avgTrend < -2 ? 'down' : 'flat'} />
        <StatCard label="Days Logged" value={analytics.total_entries} sub={`of 30 days`} />
        <StatCard label="Avg Sleep" value={`${analytics.avg_sleep}h`} sub={analytics.avg_sleep >= 7 ? 'Good' : 'Needs improvement'} 
          trend={analytics.avg_sleep >= 7 ? 'up' : 'down'} />
        <StatCard label="Best Streak" value={`${analytics.current_streak}d`} sub="consecutive high scores" trend="up" />
      </div>

      {/* Score trend */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-display font-semibold text-white">Discipline Score Over Time</p>
          <div className="flex items-center gap-1.5 text-xs">
            {avgTrend > 2 ? <><TrendingUp size={12} className="text-success" /><span className="text-success">+{avgTrend.toFixed(1)} this week</span></>
            : avgTrend < -2 ? <><TrendingDown size={12} className="text-danger" /><span className="text-danger">{avgTrend.toFixed(1)} this week</span></>
            : <><Minus size={12} className="text-gray-500" /><span className="text-gray-500">Stable</span></>}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={scoreTrend.map(d => ({ date: d.date.slice(5), score: d.score }))}
            margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={70} stroke="rgba(34,197,94,0.2)" strokeDasharray="4 4" />
            <ReferenceLine y={45} stroke="rgba(245,158,11,0.2)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5}
              dot={false} activeDot={{ r: 4, fill: '#818cf8', strokeWidth: 0 }} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2 justify-end text-[10px] font-mono">
          <span className="text-success">── 70+ Low risk</span>
          <span className="text-warn">── 45+ Medium</span>
        </div>
      </div>

      {/* Flaw frequency + Weekly */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <p className="font-display font-semibold text-white mb-4">Flaw Frequency (30d)</p>
          {flawData.length === 0 ? (
            <p className="text-gray-600 text-sm">No flaws logged yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={flawData} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 60 }}>
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {flawData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#ef4444' : i === 1 ? '#f97316' : '#f59e0b'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <p className="font-display font-semibold text-white mb-4">Weekly Average Score</p>
          {weeklyData.length === 0 ? (
            <p className="text-gray-600 text-sm">Not enough data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11, fontFamily: 'JetBrains Mono' }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
                  {weeklyData.map((d, i) => (
                    <Cell key={i} fill={d.avg >= 70 ? '#22c55e' : d.avg >= 45 ? '#f59e0b' : '#ef4444'} fillOpacity={0.75} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Activity heatmap */}
      <div className="card p-5">
        <p className="font-display font-semibold text-white mb-1">Activity Heatmap — Last 35 Days</p>
        <p className="text-xs text-gray-600 mb-4">Color = discipline score. Darker = higher score.</p>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(35, 1fr)' }}>
          {heatmap.map((d, i) => (
            <div key={i} title={`${d.date}\nScore: ${Math.round(d.score)}\nSleep: ${d.sleep}h\nExercise: ${d.exercise ? 'Yes' : 'No'}`}
              className={`h-8 rounded cursor-default transition-all hover:ring-1 hover:ring-white/20 ${!d.has_entry ? 'bg-bg-4' : ''}`}
              style={d.has_entry ? {
                background: d.score >= 70 ? `rgba(34,197,94,${0.2 + (d.score / 100) * 0.6})`
                  : d.score >= 45 ? `rgba(245,158,11,${0.2 + (d.score / 100) * 0.5})`
                  : `rgba(239,68,68,${0.2 + (d.score / 100) * 0.5})`
              } : {}}>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-gray-700 font-mono mt-2">
          <span>35 days ago</span><span>Today</span>
        </div>
        <div className="flex gap-4 mt-2 text-[10px] font-mono">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-bg-4 inline-block" />No entry</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-danger/50 inline-block" />Low</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-warn/50 inline-block" />Medium</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-success/50 inline-block" />High</span>
        </div>
      </div>

      {/* Patterns */}
      {analytics.patterns && analytics.patterns.length > 0 && (
        <div className="card p-5">
          <p className="font-display font-semibold text-white mb-3">Behavioral Patterns Detected</p>
          <div className="space-y-2">
            {analytics.patterns.map((p, i) => {
              const colors = { HIGH: 'border-danger/30 bg-danger/5 text-danger', MEDIUM: 'border-warn/30 bg-warn/5 text-warn', LOW: 'border-success/30 bg-success/5 text-success' }
              const col = colors[p.severity as keyof typeof colors] || colors.MEDIUM
              return (
                <div key={i} className={`rounded-lg border px-4 py-3 ${col}`}>
                  <p className="text-xs leading-relaxed">{p.message}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
