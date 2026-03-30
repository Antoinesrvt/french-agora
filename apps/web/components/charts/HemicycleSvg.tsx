'use client'

import { useState, useCallback } from 'react'
import { PALETTE } from '@agora/ui'

export interface HemicycleSeat {
  deputyId: string
  firstName: string
  lastName: string
  slug: string
  groupShortName: string | null
  groupColor: string | null
  votePosition?: 'for' | 'against' | 'abstention' | 'missing' | 'excused'
  /** Left-to-right political position, lower = more left */
  politicalOrder: number
}

interface HemicycleSvgProps {
  seats: HemicycleSeat[]
  /** When 'vote', colors by vote position; when 'group', colors by group */
  colorBy?: 'group' | 'vote'
  /** Called when a seat is clicked */
  onSeatClick?: (seat: HemicycleSeat) => void
  /** The currently selected deputy ID */
  selectedDeputyId?: string | null
  width?: number
  height?: number
}

const ROWS = 10
const SEAT_RADIUS = 4

function computeLayout(totalSeats: number) {
  const minR = 0.35
  const maxR = 1.0
  const radii = Array.from({ length: ROWS }, (_, i) => minR + (i / (ROWS - 1)) * (maxR - minR))
  const radiiSum = radii.reduce((a, b) => a + b, 0)
  const rawCounts = radii.map((r) => Math.round((r / radiiSum) * totalSeats))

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

export function voteColor(position: HemicycleSeat['votePosition']): string {
  switch (position) {
    case 'for': return PALETTE.vote.for
    case 'against': return PALETTE.vote.against
    case 'abstention': return PALETTE.vote.abstention
    case 'missing':
    case 'excused': return PALETTE.vote.missing
    default: return PALETTE.textMuted
  }
}

export function voteLabel(position: HemicycleSeat['votePosition']): string | null {
  switch (position) {
    case 'for': return 'Pour'
    case 'against': return 'Contre'
    case 'abstention': return 'Abstention'
    case 'missing': return 'Absent'
    case 'excused': return 'Excusé'
    default: return null
  }
}

interface TooltipState {
  seat: HemicycleSeat
  relX: number
  relY: number
}

/**
 * Interactive SVG hémicycle — seats sorted left-to-right by political spectrum.
 * Hover shows a tooltip. Click calls onSeatClick.
 */
export function HemicycleSvg({
  seats,
  colorBy = 'group',
  onSeatClick,
  selectedDeputyId,
  width = 600,
  height = 320,
}: HemicycleSvgProps) {
  const positions = computeLayout(seats.length || 577)
  const scale = (width / 2) * 0.9
  const baseCx = width / 2
  const baseCy = height - 20

  const [tooltip, setTooltip] = useState<TooltipState | null>(null)

  const handleEnter = useCallback(
    (seat: HemicycleSeat, seatCx: number, seatCy: number) => {
      setTooltip({ seat, relX: seatCx / width, relY: seatCy / height })
    },
    [width, height],
  )

  const handleLeave = useCallback(() => setTooltip(null), [])

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        style={{ maxHeight: height, display: 'block' }}
        aria-label="Hémicycle de l'Assemblée Nationale"
        role="img"
      >
        {positions.map((pos, i) => {
          const seat = seats[i]
          const isSelected = seat && seat.deputyId === selectedDeputyId

          const fill = seat
            ? colorBy === 'vote'
              ? voteColor(seat.votePosition)
              : (seat.groupColor ?? PALETTE.textMuted)
            : PALETTE.border

          const seatCx = baseCx + pos.x * scale
          const seatCy = baseCy + pos.y * scale * 0.9

          return (
            <circle
              key={i}
              cx={seatCx}
              cy={seatCy}
              r={isSelected ? SEAT_RADIUS + 2 : SEAT_RADIUS}
              fill={fill}
              opacity={seat ? 1 : 0.3}
              stroke={isSelected ? '#fff' : 'none'}
              strokeWidth={isSelected ? 1.5 : 0}
              style={seat ? { cursor: 'pointer' } : undefined}
              onMouseEnter={seat ? () => handleEnter(seat, seatCx, seatCy) : undefined}
              onMouseLeave={seat ? handleLeave : undefined}
              onClick={seat && onSeatClick ? () => onSeatClick(seat) : undefined}
            />
          )
        })}

        {/* Baseline arc */}
        <path
          d={`M ${baseCx - scale * 1.05} ${baseCy} A ${scale * 1.05} ${scale * 0.95} 0 0 1 ${baseCx + scale * 1.05} ${baseCy}`}
          fill="none"
          stroke={PALETTE.border}
          strokeWidth={1}
        />
      </svg>

      {/* Hover tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 rounded-lg border border-divider bg-content1 px-3 py-2 shadow-md"
          style={{
            left:
              tooltip.relX > 0.6
                ? `calc(${tooltip.relX * 100}% - 172px)`
                : `calc(${tooltip.relX * 100}% + 10px)`,
            top: `calc(${tooltip.relY * 100}% - 48px)`,
            minWidth: 160,
          }}
        >
          <p className="text-xs font-semibold text-foreground">
            {tooltip.seat.firstName} {tooltip.seat.lastName}
          </p>
          {tooltip.seat.groupShortName && (
            <p className="mt-0.5 text-xs text-default-500">{tooltip.seat.groupShortName}</p>
          )}
          {voteLabel(tooltip.seat.votePosition) && (
            <p
              className="mt-1 text-xs font-medium"
              style={{ color: voteColor(tooltip.seat.votePosition) }}
            >
              {voteLabel(tooltip.seat.votePosition)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
