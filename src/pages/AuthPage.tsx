import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Brain, Zap } from 'lucide-react'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode]       = useState<'login' | 'signup'>('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handle = async () => {
    setError(''); setSuccess(''); setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password)
        if (error) setError(error.message)
      } else {
        const { error } = await signUp(email, password)
        if (error) setError(error.message)
        else setSuccess('Account created! Check your email to confirm.')
      }
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent-muted border border-accent/30 mb-4">
            <Brain size={24} className="text-accent-glow" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Discipline Tracker
          </h1>
          <p className="text-gray-500 text-sm mt-1 font-body">Behavioral intelligence. Personal mastery.</p>
        </div>

        {/* Card */}
        <div className="card p-6">
          <div className="flex gap-1 mb-6 p-1 bg-bg-3 rounded-lg">
            {(['login','signup'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === m ? 'bg-accent text-white' : 'text-gray-500 hover:text-gray-300'
                }`}>
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div>
              <label className="label block mb-1">Email</label>
              <input
                type="email" value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
            <div>
              <label className="label block mb-1">Password</label>
              <input
                type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handle()}
                placeholder="••••••••"
                className="w-full bg-bg-3 border border-border focus:border-accent/50 rounded-lg px-3 py-2.5 text-sm text-white outline-none transition-colors"
              />
            </div>
          </div>

          {error   && <p className="mt-3 text-danger text-xs">{error}</p>}
          {success && <p className="mt-3 text-success text-xs">{success}</p>}

          <button onClick={handle} disabled={loading}
            className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Zap size={14} />{mode === 'login' ? 'Sign In' : 'Create Account'}</>
            )}
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Your behavioral data is private and secure.
        </p>
      </div>
    </div>
  )
}
