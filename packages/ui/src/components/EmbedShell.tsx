import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

interface EmbedShellProps {
  children: ReactNode
  /** Passed from page but ignored — embed mode is handled by AppShell in layout */
  naked?: boolean
  /** Unused — kept for API compat while pages are updated */
  title?: string
  source?: string
  className?: string
}

/**
 * Transparent wrapper kept for backwards compatibility.
 * Nav visibility in embed mode is handled by AppShell in apps/web/app/layout.tsx.
 */
export function EmbedShell({ children, className }: EmbedShellProps) {
  return <div className={cn('flex flex-1 flex-col', className)}>{children}</div>
}
