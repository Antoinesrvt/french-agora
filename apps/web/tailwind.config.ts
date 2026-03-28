import type { Config } from 'tailwindcss'
import { heroui } from '@heroui/react'
import { herouiTheme } from '@agora/ui/theme'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    '../../packages/ui/src/**/*.{ts,tsx}',
    '../../node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'france-blue': '#002395',
        'france-white': '#FFFFFF',
        'france-red': '#ED2939',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  darkMode: 'class',
  plugins: [heroui(herouiTheme)],
}

export default config
