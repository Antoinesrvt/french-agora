import { cn } from '../lib/cn.js'

interface DataBadgeProps {
  label: string
  value: string
  className?: string
}

/**
 * Small pill badge showing a label+value pair.
 * Used in EmbedShell headers and module cards for metadata.
 */
export function DataBadge({ label, value, className }: DataBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-divider bg-surface px-2 py-0.5 text-xs',
        className,
      )}
    >
      <span className="text-default-400">{label}</span>
      <span className="font-medium text-default-700">{value}</span>
    </span>
  )
}
