import { useState, useRef, useEffect } from 'react'
import { api } from '../lib/api'
import { Brain, Send, Loader2, Sparkles } from 'lucide-react'

interface Message { role: 'user' | 'assistant'; content: string; ts: Date }

const SUGGESTED = [
  'Why is my discipline score dropping?',
  'How do I stop revenge trading?',
  'What habits should I focus on this week?',
  'My sleep is bad — how does it affect my performance?',
  'Give me a 7-day improvement plan based on my data.',
  'What are my biggest behavioral risks right now?',
]

export default function AICoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello. I'm your personal discipline coach — trained on your behavioral data.\n\nI can analyze your patterns, explain why your scores are dropping, and give you specific, actionable advice.\n\nAsk me anything about your discipline, habits, trading psychology, or behavioral trends.",
      ts: new Date()
    }
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text?: string) => {
    const query = (text || input).trim()
    if (!query || loading) return
    setInput('')
    setMessages(m => [...m, { role: 'user', content: query, ts: new Date() }])
    setLoading(true)
    try {
      const res = await api.aiQuery(query)
      setMessages(m => [...m, { role: 'assistant', content: res.response, ts: new Date() }])
    } catch (e: any) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: `⚠️ Error: ${e.message}. Make sure your backend is running and GROQ_API_KEY is configured.`,
        ts: new Date()
      }])
    } finally { setLoading(false) }
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center gap-3 flex-shrink-0">
        <div className="w-9 h-9 rounded-xl bg-accent-muted border border-accent/30 flex items-center justify-center">
          <Brain size={16} className="text-accent-glow" />
        </div>
        <div>
          <p className="font-display font-semibold text-white text-sm">AI Discipline Coach</p>
          <p className="text-[11px] text-gray-500">Powered by Groq · llama3-70b · Context-aware</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-[10px] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          <span className="text-success">Online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-accent-muted border border-accent/20 flex items-center justify-center mr-2.5 mt-0.5 flex-shrink-0">
                <Sparkles size={12} className="text-accent-glow" />
              </div>
            )}
            <div className={`max-w-[75%] ${msg.role === 'user'
              ? 'bg-accent-muted border border-accent/25 text-white'
              : 'bg-bg-3 border border-border text-gray-200'
              } rounded-2xl px-4 py-3 text-sm leading-relaxed`}>
              {msg.content.split('\n').map((line, j) => (
                <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
              ))}
              <p className="text-[10px] text-gray-600 mt-1.5 font-mono">
                {msg.ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-lg bg-accent-muted border border-accent/20 flex items-center justify-center mr-2.5 mt-0.5 flex-shrink-0">
              <Sparkles size={12} className="text-accent-glow" />
            </div>
            <div className="bg-bg-3 border border-border rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 size={13} className="animate-spin text-accent-glow" />
              <span className="text-xs text-gray-500 font-mono">Analyzing your data…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="px-6 pb-3 flex-shrink-0">
          <p className="label mb-2">Suggested questions</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED.map(s => (
              <button key={s} onClick={() => send(s)}
                className="px-3 py-1.5 rounded-full border border-border bg-bg-3 text-xs text-gray-400 hover:border-accent/40 hover:text-accent-glow hover:bg-accent-muted transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-6 pb-5 flex-shrink-0">
        <div className="flex gap-3 items-end bg-bg-3 border border-border focus-within:border-accent/40 rounded-xl p-3 transition-colors">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask your coach anything… (Enter to send)"
            rows={2}
            className="flex-1 bg-transparent outline-none text-sm text-white resize-none placeholder-gray-600 leading-relaxed"
          />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-all
              disabled:opacity-30 disabled:cursor-not-allowed bg-accent hover:bg-accent-dim active:scale-95">
            <Send size={14} className="text-white" />
          </button>
        </div>
        <p className="text-[10px] text-gray-700 text-center mt-2 font-mono">
          AI has access to your last 14 days of behavioral data for context-aware responses.
        </p>
      </div>
    </div>
  )
}
