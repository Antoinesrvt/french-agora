'use client'

import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { DataBadge } from './DataBadge.js'

interface EmbedShellProps {
  children: ReactNode
  title?: string
  source?: string
  lastUpdated?: Date | string
  className?: string
  /** When true, removes padding and border — for use inside iframes */
  naked?: boolean
}

/**
 * Wraps any module page for iFrame embedding.
 * Adds a thin header with title + source attribution, and a last-updated badge.
 * Activated via ?embed=true query param.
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
    <div
      className={cn(
        'flex h-full min-h-screen w-full flex-col bg-background font-sans',
        className,
      )}
    >
      {(title ?? source ?? lastUpdated) && (
        <header className="flex items-center justify-between border-b border-divider px-4 py-2">
          <div className="flex items-center gap-2">
            {/* Tricolor bar */}
            <div className="flex h-4 w-1.5 overflow-hidden rounded-full">
              <div className="flex-1 bg-[#002395]" />
              <div className="flex-1 bg-white" />
              <div className="flex-1 bg-[#ED2939]" />
            </div>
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
