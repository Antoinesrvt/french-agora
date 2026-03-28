/**
 * French flag exact colors — single source of truth for the entire design system.
 * Used in Tailwind config, HeroUI theme, Nivo chart defaults, and MapLibre styles.
 */
export const FRANCE_COLORS = {
  blue: '#002395',
  white: '#FFFFFF',
  red: '#ED2939',
} as const

/**
 * Semantic palette derived from the flag colors.
 */
export const PALETTE = {
  // Primary actions, links, parliament
  primary: FRANCE_COLORS.blue,
  // Danger, rejection, alerts
  danger: FRANCE_COLORS.red,
  // Neutrals
  background: '#F8F9FC',
  surface: '#FFFFFF',
  border: '#E4E7F0',
  textPrimary: '#0A0F1E',
  textSecondary: '#5C6480',
  textMuted: '#9BA3BF',
  // Vote positions
  vote: {
    for: '#00A651',
    against: FRANCE_COLORS.red,
    abstention: '#F5A623',
    missing: '#9BA3BF',
    excused: '#C8CEDD',
  },
  // Parliamentary group defaults (overridden per group in DB)
  groups: {
    left: '#E63946',
    centerLeft: '#F4845F',
    center: '#7B68EE',
    centerRight: '#4A90D9',
    right: '#002395',
    farRight: '#1B1F3B',
    farLeft: '#C62828',
    ecologists: '#43A047',
    other: '#9BA3BF',
  },
} as const

export type VotePosition = keyof typeof PALETTE.vote
