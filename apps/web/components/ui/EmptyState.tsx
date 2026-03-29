import { Card, CardBody, Button } from '@/components/heroui'
import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: { label: string; href: string }
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card shadow="none" className="border border-dashed border-divider">
      <CardBody className="flex flex-col items-center gap-3 py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-default-100 text-default-400">
          {icon ?? <Inbox size={22} />}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">{title}</p>
          {description && <p className="mt-1 text-xs text-default-400">{description}</p>}
        </div>
        {action && (
          <Button as="a" href={action.href} size="sm" variant="flat" color="primary">
            {action.label}
          </Button>
        )}
      </CardBody>
    </Card>
  )
}
