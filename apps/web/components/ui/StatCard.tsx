import { Card, CardBody } from '@/components/heroui'
import { cn } from '@agora/ui'

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: 'default' | 'primary' | 'success' | 'danger' | 'warning'
}

const VALUE_COLOR = {
  default: 'text-foreground',
  primary: 'text-primary',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
}

export function StatCard({ label, value, sub, color = 'default' }: StatCardProps) {
  return (
    <Card shadow="none" className="border border-divider">
      <CardBody className="gap-0.5 p-4">
        <p className="text-xs font-medium uppercase tracking-widest text-default-400">{label}</p>
        <p className={cn('text-2xl font-bold tabular-nums leading-tight', VALUE_COLOR[color])}>
          {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
        </p>
        {sub && <p className="mt-0.5 text-xs text-default-400">{sub}</p>}
      </CardBody>
    </Card>
  )
}
