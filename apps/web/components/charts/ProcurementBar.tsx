'use client'

import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface SupplierStat {
  supplierName: string | null
  totalAmount: number
  contractCount: number
}

interface ProcurementBarProps {
  data: SupplierStat[]
}

function formatM(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)} M€`
  return `${(v / 1000).toFixed(0)} k€`
}

/**
 * Horizontal bar chart of top procurement suppliers by total contract amount.
 */
export function ProcurementBar({ data }: ProcurementBarProps) {
  const chartData = data.slice(0, 20).map((d) => ({
    supplier: (d.supplierName ?? 'Inconnu').slice(0, 30),
    Montant: Number(d.totalAmount),
  }))

  return (
    <ResponsiveBar
      data={chartData}
      keys={['Montant']}
      indexBy="supplier"
      layout="horizontal"
      theme={nivoTheme}
      colors={[PALETTE.primary]}
      margin={{ top: 8, right: 80, bottom: 24, left: 220 }}
      padding={0.3}
      borderRadius={2}
      axisLeft={{ tickSize: 0 }}
      axisBottom={{
        tickSize: 0,
        format: (v) => formatM(Number(v)),
      }}
      valueFormat={(v) => formatM(Number(v))}
      tooltip={({ indexValue, value }) => (
        <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
          <p className="font-semibold text-foreground">{indexValue}</p>
          <p className="text-default-500">
            Total : <span className="font-bold text-foreground">{formatM(Number(value))}</span>
          </p>
        </div>
      )}
    />
  )
}
