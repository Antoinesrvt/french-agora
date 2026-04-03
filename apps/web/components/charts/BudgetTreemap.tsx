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
  onNodeClick?: (ministryName: string) => void
  selectedMinistry?: string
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
export function BudgetTreemap({ data, onNodeClick, selectedMinistry }: BudgetTreemapProps) {
  const totalAllocated = data.reduce((sum, d) => sum + Number(d.allocatedCp ?? 0), 0)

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
      label={(node) => (node.width < 80 || node.height < 40 ? '' : String(node.id))}
      labelSkipSize={60}
      labelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
      parentLabelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
      innerPadding={3}
      outerPadding={3}
      colors={selectedMinistry
        ? (node) => node.id === selectedMinistry ? PALETTE.danger : PALETTE.primary
        : { scheme: 'blues' }
      }
      colorBy="id"
      borderColor={{ from: 'color', modifiers: [['darker', 0.3]] }}
      borderWidth={2}
      onClick={(node) => {
        if (onNodeClick && node.id !== 'Budget') {
          onNodeClick(String(node.id))
        }
      }}
      tooltip={({ node }) => {
        const executed = (node.data as { executed?: number }).executed ?? 0
        const execRate = node.value > 0 ? (executed / node.value) * 100 : null
        const pctOfTotal = totalAllocated > 0 ? (node.value / totalAllocated) * 100 : null

        return (
          <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md min-w-[200px]">
            <p className="font-semibold text-foreground mb-1">{node.id}</p>
            <p className="text-default-500">
              Prévu CP :{' '}
              <span className="font-medium text-foreground">{formatEuros(node.value)}</span>
            </p>
            {executed > 0 && (
              <p className="text-default-500">
                Exécuté CP :{' '}
                <span className="font-medium text-foreground">{formatEuros(executed)}</span>
              </p>
            )}
            {execRate !== null && executed > 0 && (
              <p className="text-default-500">
                Taux d&apos;exécution :{' '}
                <span className="font-medium text-foreground">{execRate.toFixed(1)} %</span>
              </p>
            )}
            {pctOfTotal !== null && node.id !== 'Budget' && (
              <p className="text-default-500">
                Part du budget :{' '}
                <span className="font-medium text-foreground">{pctOfTotal.toFixed(1)} %</span>
              </p>
            )}
            {onNodeClick && node.id !== 'Budget' && (
              <p className="mt-1 text-default-400 italic">Cliquer pour détailler</p>
            )}
          </div>
        )
      }}
    />
  )
}
