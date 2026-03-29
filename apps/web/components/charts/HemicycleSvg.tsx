'use client'

import { PALETTE } from '@agora/ui'

interface Seat {
  deputyId: string
  groupColor: string | null
  votePosition?: 'for' | 'against' | 'abstention' | 'missing' | 'excused'
}

interface HemicycleSvgProps {
  seats: Seat[]
  /** When true, colors by vote position instead of group color */
  colorBy?: 'group' | 'vote'
  width?: number
  height?: number
}

const ROWS = 10
const SEAT_RADIUS = 4
const ROW_GAP = 12

function computeLayout(totalSeats: number) {
  // Distribute seats proportionally to arc length per row
  const minR = 0.35
  const maxR = 1.0
  const radii = Array.from({ length: ROWS }, (_, i) => minR + (i / (ROWS - 1)) * (maxR - minR))
  const radiiSum = radii.reduce((a, b) => a + b, 0)
  const rawCounts = radii.map((r) => Math.round((r / radiiSum) * totalSeats))

  // Fix rounding so total matches exactly
  const diff = totalSeats - rawCounts.reduce((a, b) => a + b, 0)
  const lastIdx = rawCounts.length - 1
  rawCounts[lastIdx] = (rawCounts[lastIdx] ?? 0) + diff

  const positions: Array<{ x: number; y: number }> = []
  for (let row = 0; row < ROWS; row++) {
    const r = radii[row]!
    const n = rawCounts[row]!
    for (let i = 0; i < n; i++) {
      const angle = Math.PI * (i / (n - 1))
      positions.push({
        x: Math.cos(Math.PI - angle) * r,
        y: -Math.sin(angle) * r,
      })
    }
  }
  return positions
}

function voteColor(position: Seat['votePosition']): string {
  switch (position) {
    case 'for': return PALETTE.vote.for
    case 'against': return PALETTE.vote.against
    case 'abstention': return PALETTE.vote.abstention
    case 'missing':
    case 'excused': return PALETTE.vote.missing
    default: return PALETTE.textMuted
  }
}

/**
 * Pure SVG hémicycle — no Nivo dependency.
 * Renders 577 deputy seats in a semicircle, colored by group or vote position.
 */
export function HemicycleSvg({ seats, colorBy = 'group', width = 600, height = 320 }: HemicycleSvgProps) {
  const positions = computeLayout(seats.length || 577)
  const scale = (width / 2) * 0.9
  const cx = width / 2
  const cy = height - 20

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="100%"
      style={{ maxHeight: height }}
      aria-label="Hémicycle de l'Assemblée Nationale"
      role="img"
    >
      {positions.map((pos, i) => {
        const seat = seats[i]
        const fill = seat
          ? colorBy === 'vote'
            ? voteColor(seat.votePosition)
            : (seat.groupColor ?? PALETTE.textMuted)
          : PALETTE.border

        return (
          <circle
            key={i}
            cx={cx + pos.x * scale}
            cy={cy + pos.y * scale * 0.9}
            r={SEAT_RADIUS}
            fill={fill}
            opacity={seat ? 1 : 0.3}
          >
            {seat && <title>{seat.deputyId}</title>}
          </circle>
        )
      })}
      {/* Baseline arc */}
      <path
        d={`M ${cx - scale * 1.05} ${cy} A ${scale * 1.05} ${scale * 0.95} 0 0 1 ${cx + scale * 1.05} ${cy}`}
        fill="none"
        stroke={PALETTE.border}
        strokeWidth={1}
      />
    </svg>
  )
}
