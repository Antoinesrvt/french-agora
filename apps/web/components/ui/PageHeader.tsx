import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'

interface PageHeaderProps {
  title: string
  description?: string
  source?: string
  lastUpdated?: string
  actions?: ReactNode
  back?: { href: string; label: string }
}

export function PageHeader({ title, description, source, lastUpdated, actions, back }: PageHeaderProps) {
  return (
    <div className="border-b border-divider bg-background px-6 py-8">
      <div className="mx-auto max-w-screen-xl">
        {back && (
          <a
            href={back.href}
            className="mb-3 inline-flex items-center gap-1 text-xs text-default-400 hover:text-default-600 transition-colors"
          >
            <ChevronLeft size={13} />
            {back.label}
          </a>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
            {description && <p className="text-sm text-default-400">{description}</p>}
          </div>
          {(source || lastUpdated || actions) && (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:pt-0.5">
              {source && <span className="text-xs text-default-400">{source}</span>}
              {lastUpdated && <span className="text-xs text-default-300">· MàJ {lastUpdated}</span>}
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
