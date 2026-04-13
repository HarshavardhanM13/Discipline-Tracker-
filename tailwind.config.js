/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        display: ['"Syne"', 'sans-serif'],
        body: ['"Outfit"', 'sans-serif'],
      },
      colors: {
        bg: {
          DEFAULT: '#08080f',
          2: '#0e0e1a',
          3: '#151522',
          4: '#1c1c2c',
          5: '#22223a',
        },
        accent: {
          DEFAULT: '#6366f1',
          dim: '#4f52cc',
          glow: '#818cf8',
          muted: '#1e1e40',
        },
        success: { DEFAULT: '#22c55e', muted: '#052512' },
        danger:  { DEFAULT: '#ef4444', muted: '#200808' },
        warn:    { DEFAULT: '#f59e0b', muted: '#1e1400' },
        cyan:    { DEFAULT: '#06b6d4', muted: '#021a20' },
        border: {
          DEFAULT: 'rgba(255,255,255,0.07)',
          2: 'rgba(255,255,255,0.13)',
          accent: 'rgba(99,102,241,0.35)',
        }
      },
      boxShadow: {
        accent: '0 0 20px rgba(99,102,241,0.15)',
        danger: '0 0 16px rgba(239,68,68,0.15)',
      }
    }
  },
  plugins: []
}
