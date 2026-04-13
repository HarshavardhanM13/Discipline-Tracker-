import { createClient } from '@supabase/supabase-js'

const url  = import.meta.env.VITE_SUPABASE_URL  as string
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(url, anon)

export type Mood = 'excellent' | 'good' | 'neutral' | 'bad' | 'terrible'
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'
export type Domain = 'trading' | 'health' | 'fitness' | 'learning' | 'finance' | 'habits'

export interface FlawInput {
  flaw_type: string
  domain: Domain
  severity: number
  note?: string
}

export interface DailyEntryInput {
  entry_date?: string
  discipline_level: number
  patience_level: number
  mood: Mood
  sleep_hours: number
  water_intake: number
  exercise_done: boolean
  exercise_minutes: number
  deep_work_hours: number
  learning_hours: number
  learning_topic?: string
  traded_today: boolean
  trades_count: number
  followed_plan?: boolean | null
  trade_pnl?: number | null
  savings_done: boolean
  impulse_spent: boolean
  notes?: string
  flaws: FlawInput[]
}

export interface Goal {
  id: string
  user_id: string
  title: string
  description?: string
  domain: Domain
  target_days: number
  start_date: string
  end_date: string
  is_active: boolean
  current_streak: number
  best_streak: number
  completion_pct: number
  achieved_days?: number
  progress?: { check_date: string; achieved: boolean }[]
  created_at: string
}

export interface DailyEntry {
  id: string
  user_id: string
  entry_date: string
  discipline_level: number
  patience_level: number
  mood: Mood
  sleep_hours: number
  exercise_done: boolean
  exercise_minutes: number
  deep_work_hours: number
  learning_hours: number
  traded_today: boolean
  followed_plan?: boolean
  discipline_score: number
  risk_level: RiskLevel
  notes?: string
}

export interface Pattern {
  type: string
  message: string
  severity: string
}

export interface Analytics {
  total_entries: number
  avg_score: number
  avg_sleep: number
  current_streak: number
  flaw_frequency: Record<string, number>
  patterns: Pattern[]
  weekly_scores: Record<string, number>
  recent_feedback: { message: string; score_snapshot: number; feedback_type: string; entry_date: string }[]
  score_trend: { date: string; score: number }[]
}
