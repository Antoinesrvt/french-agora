'use client'

import { Chip } from '@heroui/react'

interface DataBadgeProps {
  label: string
  value: string
  className?: string
}

/**
 * Small metadata pill — label + value pair.
 * Wraps HeroUI Chip so it inherits the theme automatically.
 */
export function DataBadge({ label, value, className }: DataBadgeProps) {
  return (
    <Chip size="sm" variant="bordered" className={className}>
      <span className="text-default-400">{label}</span>
      <span className="ml-1 font-medium text-default-700">{value}</span>
    </Chip>
  )
}
