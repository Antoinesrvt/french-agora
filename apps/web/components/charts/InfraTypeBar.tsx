'use client'

import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface TypeStat {
  type: string
  projectCount: number
  totalBudget: number
}

interface InfraTypeBarProps {
  data: TypeStat[]
}

const TYPE_LABELS: Record<string, string> = {
  rail: 'Ferroviaire',
  road: 'Routier',
  energy: 'Énergie',
  digital: 'Numérique',
  housing: 'Logement',
  water: 'Eau',
  other: 'Autre',
}

function formatM(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)} M€`
  if (v >= 1_000) return `${(v / 1000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

export function InfraTypeBar({ data }: InfraTypeBarProps) {
  const chartData = data.map((d) => ({
    type: TYPE_LABELS[d.type] ?? d.type,
    Budget: Number(d.totalBudget),
  }))

  return (
    <ResponsiveBar
      data={chartData}
      keys={['Budget']}
      indexBy="type"
      layout="horizontal"
      theme={nivoTheme}
      colors={[PALETTE.primary]}
      margin={{ top: 8, right: 80, bottom: 24, left: 120 }}
      padding={0.35}
      borderRadius={2}
      axisLeft={{ tickSize: 0 }}
      axisBottom={{ tickSize: 0, format: (v) => formatM(Number(v)) }}
      valueFormat={(v) => formatM(Number(v))}
      tooltip={({ indexValue, value }) => (
        <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
          <p className="font-semibold text-foreground">{indexValue}</p>
          <p className="text-default-500">
            Budget : <span className="font-bold text-foreground">{formatM(Number(value))}</span>
          </p>
        </div>
      )}
    />
  )
}
