import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  source?: string
  lastUpdated?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, source, lastUpdated, actions }: PageHeaderProps) {
  return (
    <div className="border-b border-divider bg-background/60 px-6 py-5 backdrop-blur-sm">
      <div className="mx-auto max-w-screen-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
            {description && <p className="text-sm text-default-400">{description}</p>}
          </div>
          {(source || lastUpdated || actions) && (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:pt-0.5">
              {source && (
                <span className="text-xs text-default-400">{source}</span>
              )}
              {lastUpdated && (
                <span className="text-xs text-default-300">· MàJ {lastUpdated}</span>
              )}
              {actions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
