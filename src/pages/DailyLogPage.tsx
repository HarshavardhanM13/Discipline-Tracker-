import { useState } from 'react'
import { api } from '../lib/api'
import { DailyEntryInput, FlawInput, Domain, Mood } from '../lib/supabase'
import { CheckCircle, Plus, X, Loader2, ChevronDown, ChevronUp } from 'lucide-react'

const FLAW_OPTIONS = [
  { value: 'revenge_trading',  label: 'Revenge Trading',  domain: 'trading' as Domain },
  { value: 'FOMO',             label: 'FOMO',             domain: 'trading' as Domain },
  { value: 'impulsive_trade',  label: 'Impulsive Trade',  domain: 'trading' as Domain },
  { value: 'procrastination',  label: 'Procrastination',  domain: 'habits' as Domain },
  { value: 'doom_scrolling',   label: 'Doom Scrolling',   domain: 'habits' as Domain },
  { value: 'skip_workout',     label: 'Skipped Workout',  domain: 'fitness' as Domain },
  { value: 'binge_eating',     label: 'Binge Eating',     domain: 'health' as Domain },
  { value: 'overspending',     label: 'Overspending',     domain: 'finance' as Domain },
  { value: 'poor_sleep',       label: 'Poor Sleep',       domain: 'health' as Domain },
  { value: 'no_learning',      label: 'Skipped Learning', domain: 'learning' as Domain },
]

const MOOD_OPTIONS: { value: Mood; label: string; emoji: string }[] = [
  { value: 'excellent', label: 'Excellent', emoji: '🔥' },
  { value: 'good',      label: 'Good',      emoji: '😊' },
  { value: 'neutral',   label: 'Neutral',   emoji: '😐' },
  { value: 'bad',       label: 'Bad',       emoji: '😞' },
  { value: 'terrible',  label: 'Terrible',  emoji: '💀' },
]

function SliderField({
  label, value, onChange, min = 1, max = 10, step = 1, unit = '',
  colorize = false
}: {
  label: string; value: number; onChange: (v: number) => void
  min?: number; max?: number; step?: number; unit?: string; colorize?: boolean
}) {
  const pct = ((value - min) / (max - min)) * 100
  const color = colorize
    ? pct >= 60 ? '#22c55e' : pct >= 30 ? '#f59e0b' : '#ef4444'
    : '#6366f1'
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <label className="label">{label}</label>
        <span className="font-mono text-sm font-bold" style={{ color }}>
          {value}{unit}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{ background: `linear-gradient(to right, ${color} ${pct}%, rgba(255,255,255,0.08) ${pct}%)` }}
      />
      <div className="flex justify-between text-[10px] text-gray-700 mt-1 font-mono">
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  )
}

function Section({ title, children, defaultOpen = true }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-bg-3 transition-colors">
        <p className="font-display font-semibold text-white text-sm">{title}</p>
        {open ? <ChevronUp size={14} className="text-gray-500" /> : <ChevronDown size={14} className="text-gray-500" />}
      </button>
      {open && <div className="px-5 pb-5 space-y-4">{children}</div>}
    </div>
  )
}

const defaultEntry = (): DailyEntryInput => ({
  discipline_level: 5, patience_level: 5, mood: 'neutral',
  sleep_hours: 7, water_intake: 2, exercise_done: false, exercise_minutes: 0,
  deep_work_hours: 0, learning_hours: 0, learning_topic: '',
  traded_today: false, trades_count: 0, followed_plan: null, trade_pnl: null,
  savings_done: false, impulse_spent: false, notes: '', flaws: [],
})

export default function DailyLogPage() {
  const [form, setForm]       = useState<DailyEntryInput>(defaultEntry())
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState<{ score: number; risk_level: string; feedback: string; patterns: any[] } | null>(null)
  const [error, setError]     = useState('')

  const set = (key: keyof DailyEntryInput, value: any) =>
    setForm(f => ({ ...f, [key]: value }))

  const addFlaw = (flawValue: string) => {
    const opt = FLAW_OPTIONS.find(f => f.value === flawValue)
    if (!opt) return
    if (form.flaws.find(f => f.flaw_type === flawValue)) return
    const flaw: FlawInput = { flaw_type: opt.value, domain: opt.domain, severity: 3 }
    setForm(f => ({ ...f, flaws: [...f.flaws, flaw] }))
  }

  const removeFlaw = (flaw_type: string) =>
    setForm(f => ({ ...f, flaws: f.flaws.filter(fl => fl.flaw_type !== flaw_type) }))

  const updateFlawSeverity = (flaw_type: string, severity: number) =>
    setForm(f => ({ ...f, flaws: f.flaws.map(fl => fl.flaw_type === flaw_type ? { ...fl, severity } : fl) }))

  const submit = async () => {
    setError(''); setLoading(true); setResult(null)
    try {
      const res = await api.submitEntry(form)
      setResult(res)
      setForm(defaultEntry())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e: any) {
      setError(e.message)
    } finally { setLoading(false) }
  }

  const riskColors = { LOW: 'text-success bg-success/10 border-success/30', MEDIUM: 'text-warn bg-warn/10 border-warn/30', HIGH: 'text-danger bg-danger/10 border-danger/30' }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-white">Daily Log</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Result */}
        {result && (
          <div className="card border-accent/30 bg-accent/5 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle size={20} className="text-success" />
              <p className="font-display font-semibold text-white">Entry Submitted</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-center">
                <p className="font-mono text-3xl font-bold text-accent-glow">{Math.round(result.score)}</p>
                <p className="text-[10px] text-gray-500 font-mono">SCORE</p>
              </div>
              <div className={`px-3 py-1 rounded-full border text-xs font-mono font-bold ${riskColors[result.risk_level as keyof typeof riskColors]}`}>
                {result.risk_level} RISK
              </div>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed border-t border-border pt-3">{result.feedback}</p>
            {result.patterns?.length > 0 && (
              <div className="space-y-1.5 border-t border-border pt-3">
                {result.patterns.slice(0, 2).map((p: any, i: number) => (
                  <p key={i} className="text-xs text-warn">⚠ {p.message}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="card border-danger/30 bg-danger/5 p-4">
            <p className="text-danger text-sm">{error}</p>
          </div>
        )}

        {/* Core Discipline */}
        <Section title="Core Discipline">
          <SliderField label="Discipline Level" value={form.discipline_level}
            onChange={v => set('discipline_level', v)} colorize />
          <SliderField label="Patience Level" value={form.patience_level}
            onChange={v => set('patience_level', v)} colorize />
          <div>
            <label className="label block mb-2">Mood</label>
            <div className="flex gap-2">
              {MOOD_OPTIONS.map(m => (
                <button key={m.value} onClick={() => set('mood', m.value)}
                  className={`flex-1 py-2 rounded-lg text-xs flex flex-col items-center gap-1 border transition-all ${
                    form.mood === m.value ? 'border-accent bg-accent-muted text-accent-glow' : 'border-border bg-bg-3 text-gray-500 hover:border-border-2'
                  }`}>
                  <span className="text-base">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Sleep & Health */}
        <Section title="Sleep & Health">
          <SliderField label="Sleep Hours" value={form.sleep_hours}
            onChange={v => set('sleep_hours', v)} min={0} max={12} step={0.5} unit="h" colorize />
          <SliderField label="Water Intake" value={form.water_intake}
            onChange={v => set('water_intake', v)} min={0} max={5} step={0.25} unit="L" colorize />
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="label">Exercise</label>
              <button onClick={() => set('exercise_done', !form.exercise_done)}
                className={`relative w-10 h-5 rounded-full transition-colors ${form.exercise_done ? 'bg-success' : 'bg-bg-5'}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.exercise_done ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
            {form.exercise_done && (
              <SliderField label="Exercise Minutes" value={form.exercise_minutes}
                onChange={v => set('exercise_minutes', v)} min={0} max={180} step={5} unit="min" />
            )}
          </div>
        </Section>

        {/* Deep Work & Learning */}
        <Section title="Deep Work & Learning">
          <SliderField label="Deep Work Hours" value={form.deep_work_hours}
            onChange={v => set('deep_work_hours', v)} min={0} max={12} step={0.5} unit="h" colorize />
          <SliderField label="Learning Hours" value={form.learning_hours}
            onChange={v => set('learning_hours', v)} min={0} max={10} step={0.5} unit="h" colorize />
          <div>
            <label className="label block mb-1.5">Learning Topic</label>
            <input type="text" value={form.learning_topic || ''}
              onChange={e => set('learning_topic', e.target.value)}
              placeholder="e.g. React, Trading Psychology, Systems Thinking"
              className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2 text-sm text-white outline-none transition-colors" />
          </div>
        </Section>

        {/* Trading */}
        <Section title="Trading" defaultOpen={false}>
          <div className="flex items-center justify-between">
            <label className="label">Traded Today</label>
            <button onClick={() => set('traded_today', !form.traded_today)}
              className={`relative w-10 h-5 rounded-full transition-colors ${form.traded_today ? 'bg-accent' : 'bg-bg-5'}`}>
              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.traded_today ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
          {form.traded_today && (
            <>
              <SliderField label="Number of Trades" value={form.trades_count}
                onChange={v => set('trades_count', v)} min={0} max={30} />
              <div>
                <label className="label block mb-2">Followed Trading Plan?</label>
                <div className="flex gap-2">
                  {[{ v: true, l: 'Yes ✅' }, { v: false, l: 'No ❌' }, { v: null, l: 'N/A' }].map(({ v, l }) => (
                    <button key={String(v)} onClick={() => set('followed_plan', v)}
                      className={`flex-1 py-2 rounded-lg text-xs border transition-all ${
                        form.followed_plan === v ? 'border-accent bg-accent-muted text-accent-glow' : 'border-border bg-bg-3 text-gray-500'
                      }`}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label block mb-1.5">Trade P&L (optional)</label>
                <input type="number" value={form.trade_pnl ?? ''}
                  onChange={e => set('trade_pnl', e.target.value ? Number(e.target.value) : null)}
                  placeholder="e.g. 250 or -150"
                  className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2 text-sm text-white outline-none" />
              </div>
            </>
          )}
        </Section>

        {/* Finance */}
        <Section title="Finance" defaultOpen={false}>
          <div className="space-y-3">
            {[
              { key: 'savings_done' as const, label: 'Saved money today', positive: true },
              { key: 'impulse_spent' as const, label: 'Made impulse purchases', positive: false },
            ].map(({ key, label, positive }) => (
              <div key={key} className="flex items-center justify-between">
                <label className="text-sm text-gray-300">{label}</label>
                <button onClick={() => set(key, !form[key])}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    form[key] ? (positive ? 'bg-success' : 'bg-danger') : 'bg-bg-5'
                  }`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </Section>

        {/* Flaws */}
        <Section title="Flaws & Mistakes">
          <div>
            <label className="label block mb-2">Add Flaw</label>
            <div className="flex flex-wrap gap-2">
              {FLAW_OPTIONS.filter(f => !form.flaws.find(fl => fl.flaw_type === f.value)).map(f => (
                <button key={f.value} onClick={() => addFlaw(f.value)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-bg-3 text-xs text-gray-400 hover:border-danger/40 hover:text-danger hover:bg-danger/5 transition-all">
                  <Plus size={10} />{f.label}
                </button>
              ))}
            </div>
          </div>
          {form.flaws.length > 0 && (
            <div className="space-y-2">
              {form.flaws.map(flaw => (
                <div key={flaw.flaw_type} className="card-inner p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-danger capitalize">{flaw.flaw_type.replace(/_/g, ' ')}</p>
                    <button onClick={() => removeFlaw(flaw.flaw_type)}>
                      <X size={13} className="text-gray-500 hover:text-danger" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="label">Severity</span>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => (
                        <button key={s} onClick={() => updateFlawSeverity(flaw.flaw_type, s)}
                          className={`w-6 h-6 rounded text-xs font-mono border transition-all ${
                            s <= flaw.severity ? 'bg-danger/20 border-danger/40 text-danger' : 'bg-bg-4 border-border text-gray-600'
                          }`}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Notes */}
        <Section title="Reflection Notes" defaultOpen={false}>
          <textarea value={form.notes || ''} onChange={e => set('notes', e.target.value)}
            rows={4} placeholder="What happened today? What will you do differently tomorrow?"
            className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-white outline-none resize-none transition-colors leading-relaxed" />
        </Section>

        {/* Submit */}
        <button onClick={submit} disabled={loading}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Calculating Score…</> : '⚡ Submit Daily Log'}
        </button>

        <p className="text-center text-gray-700 text-xs pb-4">
          Your score will be calculated and feedback generated instantly.
        </p>
      </div>
    </div>
  )
}
