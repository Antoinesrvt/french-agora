'use client'

import { Chip } from '@heroui/react'
import type { VotePosition } from '../theme/colors.js'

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
 * Maps a vote position to the HeroUI semantic color token.
 * All colors come from the HeroUI theme — never hardcoded.
 */
const CHIP_COLOR: Record<VotePosition, 'success' | 'danger' | 'warning' | 'default'> = {
  for: 'success',
  against: 'danger',
  abstention: 'warning',
  missing: 'default',
  excused: 'default',
}

export function VoteBadge({ position, className }: VoteBadgeProps) {
  return (
    <Chip
      size="sm"
      variant="flat"
      color={CHIP_COLOR[position]}
      className={className}
    >
      {LABELS[position]}
    </Chip>
  )
}
