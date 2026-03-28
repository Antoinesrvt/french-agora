import type { HeroUIPluginConfig } from '@heroui/react'
import { FRANCE_COLORS } from './colors.js'

export const herouiTheme: HeroUIPluginConfig = {
  themes: {
    light: {
      colors: {
        primary: {
          50: '#E6EAFF',
          100: '#C0C9FF',
          200: '#99A7FF',
          300: '#7385FF',
          400: '#4D63FF',
          500: FRANCE_COLORS.blue,
          600: '#001C77',
          700: '#001459',
          800: '#000C3B',
          900: '#00041E',
          DEFAULT: FRANCE_COLORS.blue,
          foreground: FRANCE_COLORS.white,
        },
        danger: {
          50: '#FFE8EA',
          100: '#FFBDC2',
          200: '#FF919A',
          300: '#FF6573',
          400: '#F4374C',
          500: FRANCE_COLORS.red,
          600: '#BE1E2D',
          700: '#8F1622',
          800: '#5F0E17',
          900: '#30070C',
          DEFAULT: FRANCE_COLORS.red,
          foreground: FRANCE_COLORS.white,
        },
        success: {
          DEFAULT: '#00A651',
          foreground: FRANCE_COLORS.white,
        },
        background: '#F8F9FC',
        foreground: '#0A0F1E',
        divider: '#E4E7F0',
      },
    },
    dark: {
      colors: {
        primary: {
          DEFAULT: '#4D6FFF',
          foreground: FRANCE_COLORS.white,
        },
        danger: {
          DEFAULT: '#FF6573',
          foreground: FRANCE_COLORS.white,
        },
        background: '#0A0F1E',
        foreground: '#F0F2FA',
        divider: '#1E2540',
      },
    },
  },
}
