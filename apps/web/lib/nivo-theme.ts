import type { Theme } from '@nivo/core'
import { PALETTE } from '@agora/ui'

/**
 * Shared Nivo theme — references PALETTE tokens, never raw hex.
 * Import and spread into every Nivo chart's `theme` prop.
 */
export const nivoTheme: Theme = {
  background: 'transparent',
  text: {
    fontSize: 12,
    fill: PALETTE.textSecondary,
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  axis: {
    domain: { line: { stroke: PALETTE.border, strokeWidth: 1 } },
    legend: { text: { fontSize: 12, fill: PALETTE.textSecondary, fontFamily: 'Inter, system-ui, sans-serif' } },
    ticks: {
      line: { stroke: PALETTE.border, strokeWidth: 1 },
      text: { fontSize: 11, fill: PALETTE.textMuted, fontFamily: 'Inter, system-ui, sans-serif' },
    },
  },
  grid: {
    line: { stroke: PALETTE.border, strokeWidth: 1, strokeDasharray: '4 4' },
  },
  legends: {
    title: { text: { fontSize: 12, fill: PALETTE.textPrimary } },
    text: { fontSize: 12, fill: PALETTE.textSecondary },
    ticks: { line: {}, text: { fontSize: 10, fill: PALETTE.textMuted } },
  },
  annotations: {
    text: { fontSize: 13, fill: PALETTE.textPrimary, outlineWidth: 2, outlineColor: PALETTE.surface },
    link: { stroke: PALETTE.border, strokeWidth: 1 },
    outline: { stroke: PALETTE.border, strokeWidth: 2 },
    symbol: { fill: PALETTE.border, outlineWidth: 2, outlineColor: PALETTE.surface },
  },
  tooltip: {
    container: {
      background: PALETTE.surface,
      color: PALETTE.textPrimary,
      fontSize: 12,
      fontFamily: 'Inter, system-ui, sans-serif',
      borderRadius: 8,
      boxShadow: '0 4px 24px rgba(0, 0, 0, 0.08)',
      border: `1px solid ${PALETTE.border}`,
      padding: '8px 12px',
    },
    basic: {},
    chip: {},
    table: {},
    tableCell: {},
    tableCellValue: {},
  },
}

/** Vote position colors for charts — uses PALETTE, never hardcoded */
export const VOTE_COLORS = {
  Pour: PALETTE.vote.for,
  Contre: PALETTE.vote.against,
  Abstention: PALETTE.vote.abstention,
  Absent: PALETTE.vote.missing,
} as const
