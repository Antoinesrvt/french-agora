'use client'

import type { ReactNode } from 'react'
import { Card, CardBody, CardHeader } from '@heroui/react'
import { cn } from '../lib/cn'
import { DataBadge } from './DataBadge'

interface ModuleCardProps {
  title: string
  description?: string
  source?: string
  lastUpdated?: string
  children: ReactNode
  className?: string
  href?: string
}

/**
 * Standard container for a dashboard module on the home page.
 * Each card links to the full module page and is individually embeddable.
 */
export function ModuleCard({
  title,
  description,
  source,
  lastUpdated,
  children,
  className,
  href,
}: ModuleCardProps) {
  return (
    <Card
      className={cn('border border-divider bg-surface', className)}
      isPressable={!!href}
      as={href ? 'a' : 'div'}
      {...(href ? { href } : {})}
    >
      <CardHeader className="flex flex-col items-start gap-1 pb-2">
        <div className="flex w-full items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <div className="flex gap-1.5">
            {source && <DataBadge label="Source" value={source} />}
            {lastUpdated && <DataBadge label="MàJ" value={lastUpdated} />}
          </div>
        </div>
        {description && <p className="text-sm text-default-500">{description}</p>}
      </CardHeader>
      <CardBody className="pt-0">{children}</CardBody>
    </Card>
  )
}
