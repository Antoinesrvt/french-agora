'use client'

import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { DataBadge } from './DataBadge.js'
import { TricolorBar } from './TricolorBar.js'

interface EmbedShellProps {
  children: ReactNode
  title?: string
  source?: string
  lastUpdated?: Date | string
  className?: string
  /** Strip padding and header — for use inside iFrames (?embed=true) */
  naked?: boolean
}

/**
 * Wraps any module page for standalone iFrame embedding.
 * Header uses HeroUI tokens for all colors except the tricolor bar,
 * which references CSS custom properties (--france-*) set in globals.css.
 */
export function EmbedShell({
  children,
  title,
  source,
  lastUpdated,
  className,
  naked = false,
}: EmbedShellProps) {
  if (naked) {
    return <div className={cn('h-full w-full', className)}>{children}</div>
  }

  return (
    <div className={cn('flex h-full min-h-screen w-full flex-col bg-background font-sans', className)}>
      {(title ?? source ?? lastUpdated) && (
        <header className="flex items-center justify-between border-b border-divider px-4 py-2">
          <div className="flex items-center gap-2">
            <TricolorBar orientation="vertical" />
            {title && <span className="text-sm font-semibold text-foreground">{title}</span>}
          </div>
          <div className="flex items-center gap-2">
            {source && <DataBadge label="Source" value={source} />}
            {lastUpdated && (
              <DataBadge
                label="MàJ"
                value={
                  lastUpdated instanceof Date
                    ? lastUpdated.toLocaleDateString('fr-FR')
                    : lastUpdated
                }
              />
            )}
          </div>
        </header>
      )}
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}
