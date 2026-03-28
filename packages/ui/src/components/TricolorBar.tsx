import { cn } from '../lib/cn.js'

interface TricolorBarProps {
  /** 'vertical' for nav brand bar, 'horizontal' for hero accent */
  orientation?: 'vertical' | 'horizontal'
  className?: string
}

/**
 * French flag tricolor accent bar.
 * Uses --france-* CSS custom properties defined in globals.css — no hardcoded hex values.
 * These vars are set once in the app's CSS layer and flow through here automatically.
 */
export function TricolorBar({ orientation = 'vertical', className }: TricolorBarProps) {
  const isVertical = orientation === 'vertical'

  return (
    <div
      className={cn(
        'overflow-hidden rounded-full',
        isVertical ? 'flex h-5 w-1.5 flex-col' : 'flex h-1 w-24 flex-row',
        className,
      )}
      aria-hidden="true"
    >
      <div className={cn('flex-1', isVertical ? 'w-full' : 'h-full')} style={{ backgroundColor: 'var(--france-blue)' }} />
      <div className={cn('flex-1', isVertical ? 'w-full' : 'h-full')} style={{ backgroundColor: 'var(--france-white)', borderTop: isVertical ? 'none' : undefined, borderLeft: isVertical ? undefined : '1px solid var(--heroui-divider)' }} />
      <div className={cn('flex-1', isVertical ? 'w-full' : 'h-full')} style={{ backgroundColor: 'var(--france-red)' }} />
    </div>
  )
}
