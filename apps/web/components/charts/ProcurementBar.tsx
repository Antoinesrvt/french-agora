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

interface ChartDatum {
  [key: string]: string | number
  supplier: string
  Montant: number
  actualMontant: number
  contractCount: number
}

function formatAmount(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1).replace('.', ',')} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toFixed(0)} €`
}

/**
 * Horizontal bar chart of top procurement suppliers by total contract amount.
 */
export function ProcurementBar({ data }: ProcurementBarProps) {
  const raw = data.slice(0, 20).map((d) => ({
    supplier: (d.supplierName ?? 'Inconnu').slice(0, 40),
    actualMontant: Number(d.totalAmount),
    contractCount: d.contractCount,
  }))

  // Compute median for outlier capping
  const sorted = [...raw].sort((a, b) => a.actualMontant - b.actualMontant)
  const mid = Math.floor(sorted.length / 2)
  const median = sorted.length === 0
    ? 0
    : sorted.length % 2 === 0
      ? ((sorted[mid - 1]?.actualMontant ?? 0) + (sorted[mid]?.actualMontant ?? 0)) / 2
      : (sorted[mid]?.actualMontant ?? 0)
  const displayMax = median * 8

  const hasCapped = raw.some((d) => d.actualMontant > displayMax)

  const chartData: ChartDatum[] = raw.map((d) => ({
    supplier: d.supplier,
    Montant: Math.min(d.actualMontant, displayMax),
    actualMontant: d.actualMontant,
    contractCount: d.contractCount,
  }))

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <ResponsiveBar<ChartDatum>
          data={chartData}
          keys={['Montant']}
          indexBy="supplier"
          layout="horizontal"
          theme={nivoTheme}
          colors={[PALETTE.primary]}
          margin={{ top: 8, right: 100, bottom: 40, left: 200 }}
          padding={0.3}
          borderRadius={2}
          axisLeft={{ tickSize: 0 }}
          axisBottom={{
            tickSize: 0,
            format: (v) => formatAmount(Number(v)),
            legend: 'M€',
            legendOffset: 32,
            legendPosition: 'middle',
          }}
          valueFormat={(v) => formatAmount(Number(v))}
          label={(d) => formatAmount(Number((d.data as ChartDatum).actualMontant))}
          labelSkipWidth={40}
          tooltip={({ indexValue, data: d }) => (
            <div className="rounded-lg border border-divider bg-content1 px-3 py-2 text-sm shadow-md">
              <p className="font-semibold text-foreground">{indexValue}</p>
              <p className="text-default-500">
                Total :{' '}
                <span className="font-bold text-foreground">
                  {formatAmount(d.actualMontant)}
                </span>
              </p>
              <p className="text-default-500">
                Contrats :{' '}
                <span className="font-bold text-foreground">{d.contractCount}</span>
              </p>
            </div>
          )}
        />
      </div>
      {hasCapped && (
        <p className="mt-1 text-xs text-default-400">
          * Certaines valeurs sont tronquées pour la lisibilité
        </p>
      )}
    </div>
  )
}
