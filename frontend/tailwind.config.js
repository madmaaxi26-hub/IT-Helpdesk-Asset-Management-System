/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      
colors: {
  surface:    '#080D18',
  panel:      '#111827',
  border:     '#253247',
  ink:        '#F1F5F9',
  muted:      '#94A3B8',
  sidebar:    '#070B14',
  cyan:       '#38BDF8',
  'cyan-dim': '#0EA5E9',
  'cyan-soft':'#0C2538',
},

    },
  },
  plugins: [],
}