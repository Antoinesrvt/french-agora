'use client'

import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface RegionStat {
  region: string
  projectCount: number
  totalBudget: number
}

interface InfraRegionBarProps {
  data: RegionStat[]
}

interface ChartDatum {
  [key: string]: string | number
  region: string
  Budget: number
  projectCount: number
}

const REGION_NAMES: Record<string, string> = {
  '11': 'Île-de-France',
  '24': 'Centre-Val de Loire',
  '27': 'Bourgogne-Franche-Comté',
  '28': 'Normandie',
  '32': 'Hauts-de-France',
  '44': 'Grand Est',
  '52': 'Pays de la Loire',
  '53': 'Bretagne',
  '75': 'Nouvelle-Aquitaine',
  '76': 'Occitanie',
  '84': 'Auvergne-Rhône-Alpes',
  '93': "Provence-Alpes-Côte d'Azur",
  '01': 'Guadeloupe',
  '02': 'Martinique',
  '03': 'Guyane',
  '04': 'La Réunion',
  '06': 'Mayotte',
}

function formatM(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)} M€`
  if (v >= 1_000) return `${(v / 1000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

export function InfraRegionBar({ data }: InfraRegionBarProps) {
  const chartData: ChartDatum[] = data.map((d) => ({
    region: REGION_NAMES[d.region] ?? d.region,
    Budget: Number(d.totalBudget),
    projectCount: d.projectCount,
  }))

  return (
    <ResponsiveBar<ChartDatum>
      data={chartData}
      keys={['Budget']}
      indexBy="region"
      layout="horizontal"
      theme={nivoTheme}
      colors={[PALETTE.primary]}
      margin={{ top: 8, right: 80, bottom: 24, left: 160 }}
      padding={0.35}
      borderRadius={2}
      axisLeft={{ tickSize: 0 }}
      axisBottom={{ tickSize: 0, format: (v) => formatM(Number(v)) }}
      valueFormat={(v) => formatM(Number(v))}
      tooltip={({ indexValue, value, data: d }) => (
        <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
          <p className="font-semibold text-foreground">{indexValue}</p>
          <p className="text-default-500">
            Budget : <span className="font-bold text-foreground">{formatM(Number(value))}</span>
          </p>
          <p className="text-default-500">
            Programmes : <span className="font-bold text-foreground">{d.projectCount}</span>
          </p>
        </div>
      )}
    />
  )
}
