import { cn } from '../lib/cn.js'
import type { VotePosition } from '../theme/colors.js'
import { PALETTE } from '../theme/colors.js'

interface VoteBadgeProps {
  position: VotePosition
  className?: string
}

const LABELS: Record<VotePosition, string> = {
  for: 'Pour',
  against: 'Contre',
  abstention: 'Abstention',
  missing: 'Absent',
  excused: 'Excusé',
}

/**
 * Colored pill indicating a deputy's vote position.
 */
export function VoteBadge({ position, className }: VoteBadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', className)}
      style={{
        backgroundColor: `${PALETTE.vote[position]}20`,
        color: PALETTE.vote[position],
        border: `1px solid ${PALETTE.vote[position]}40`,
      }}
    >
      {LABELS[position]}
    </span>
  )
}
