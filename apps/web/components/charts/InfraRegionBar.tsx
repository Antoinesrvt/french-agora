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
  actualBudget: number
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

function formatAmount(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1).replace('.', ',')} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toFixed(0)} €`
}

export function InfraRegionBar({ data }: InfraRegionBarProps) {
  const raw = data.map((d) => ({
    region: REGION_NAMES[d.region] ?? d.region,
    actualBudget: Number(d.totalBudget),
    projectCount: d.projectCount,
  }))

  // Compute median for outlier capping
  const sorted = [...raw].sort((a, b) => a.actualBudget - b.actualBudget)
  const mid = Math.floor(sorted.length / 2)
  const median = sorted.length === 0
    ? 0
    : sorted.length % 2 === 0
      ? ((sorted[mid - 1]?.actualBudget ?? 0) + (sorted[mid]?.actualBudget ?? 0)) / 2
      : (sorted[mid]?.actualBudget ?? 0)
  const displayMax = median * 8

  const hasCapped = raw.some((d) => d.actualBudget > displayMax)

  const chartData: ChartDatum[] = raw.map((d) => ({
    region: d.region,
    Budget: Math.min(d.actualBudget, displayMax),
    actualBudget: d.actualBudget,
    projectCount: d.projectCount,
  }))

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <ResponsiveBar<ChartDatum>
          data={chartData}
          keys={['Budget']}
          indexBy="region"
          layout="horizontal"
          theme={nivoTheme}
          colors={[PALETTE.primary]}
          margin={{ top: 8, right: 100, bottom: 40, left: 180 }}
          padding={0.35}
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
          label={(d) => formatAmount(Number((d.data as ChartDatum).actualBudget))}
          labelSkipWidth={40}
          tooltip={({ indexValue, data: d }) => (
            <div className="rounded-lg border border-divider bg-content1 px-3 py-2 text-sm shadow-md">
              <p className="font-semibold text-foreground">{indexValue}</p>
              <p className="text-default-500">
                Budget :{' '}
                <span className="font-bold text-foreground">
                  {formatAmount(d.actualBudget)}
                </span>
              </p>
              <p className="text-default-500">
                Programmes :{' '}
                <span className="font-bold text-foreground">{d.projectCount}</span>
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
