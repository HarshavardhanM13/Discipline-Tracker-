import { supabase, DailyEntryInput, GoalInput } from './supabase'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function authHeaders() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Not authenticated')
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
}

async function req(method: string, path: string, body?: unknown) {
  const headers = await authHeaders()
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'API error')
  }
  return res.json()
}

export const api = {
  submitEntry:      (data: DailyEntryInput)             => req('POST', '/entry', data),
  getHistory:       (days = 30)                         => req('GET', `/history?days=${days}`),
  getAnalytics:     ()                                  => req('GET', '/analytics'),
  createGoal:       (data: GoalInput)                   => req('POST', '/goal', data),
  getGoals:         ()                                  => req('GET', '/goals'),
  logGoalProgress:  (goal_id: string, achieved: boolean, note?: string) =>
                      req('POST', '/goal-progress', { goal_id, achieved, note }),
  aiQuery:          (query: string)                     => req('POST', '/ai-query', { query }),
}
