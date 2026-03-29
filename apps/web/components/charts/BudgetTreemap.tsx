'use client'

import { ResponsiveTreeMap } from '@nivo/treemap'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface BudgetNode {
  ministry: string | null
  allocatedCp: number | null
  executedCp: number | null
}

interface BudgetTreemapProps {
  data: BudgetNode[]
}

function formatEuros(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Md€`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)} M€`
  return `${value.toLocaleString('fr-FR')} €`
}

/**
 * Treemap of state budget by ministry — allocated vs executed.
 * Uses Nivo TreeMap with centralized theme.
 */
export function BudgetTreemap({ data }: BudgetTreemapProps) {
  const root = {
    name: 'Budget',
    children: data
      .filter((d) => d.allocatedCp && d.allocatedCp > 0)
      .map((d) => ({
        name: d.ministry ?? 'Inconnu',
        value: Number(d.allocatedCp),
        executed: Number(d.executedCp ?? 0),
      })),
  }

  return (
    <ResponsiveTreeMap
      data={root}
      identity="name"
      value="value"
      theme={nivoTheme}
      valueFormat={(v) => formatEuros(Number(v))}
      margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
      label="name"
      labelSkipSize={48}
      labelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
      parentLabelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
      colors={{ scheme: 'blues' }}
      borderColor={{ from: 'color', modifiers: [['darker', 0.3]] }}
      borderWidth={2}
      tooltip={({ node }) => (
        <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
          <p className="font-semibold text-foreground">{node.id}</p>
          <p className="text-default-500">
            Prévu CP : <span className="font-medium text-foreground">{formatEuros(node.value)}</span>
          </p>
        </div>
      )}
    />
  )
}
