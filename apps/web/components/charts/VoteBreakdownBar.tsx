'use client'

import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme, VOTE_COLORS } from '@/lib/nivo-theme'

interface GroupVote {
  groupShortName: string | null
  groupColor: string | null
  for: number
  against: number
  abstention: number
  missing: number
}

interface VoteBreakdownBarProps {
  data: GroupVote[]
}

/**
 * Stacked bar showing FOR / AGAINST / ABSTENTION / ABSENT per parliamentary group.
 * Colors from VOTE_COLORS (→ PALETTE), group labels from DB.
 */
export function VoteBreakdownBar({ data }: VoteBreakdownBarProps) {
  const chartData = data.map((g) => ({
    group: g.groupShortName ?? '?',
    Pour: Number(g.for),
    Contre: Number(g.against),
    Abstention: Number(g.abstention),
    Absent: Number(g.missing),
  }))

  return (
    <ResponsiveBar
      data={chartData}
      keys={['Pour', 'Contre', 'Abstention', 'Absent']}
      indexBy="group"
      layout="horizontal"
      theme={nivoTheme}
      colors={({ id }) => VOTE_COLORS[id as keyof typeof VOTE_COLORS] ?? '#ccc'}
      margin={{ top: 8, right: 120, bottom: 24, left: 72 }}
      padding={0.3}
      borderRadius={2}
      axisLeft={{ tickSize: 0 }}
      axisBottom={{ tickSize: 0, format: (v) => (v === 0 ? '' : String(v)) }}
      legends={[
        {
          dataFrom: 'keys',
          anchor: 'bottom-right',
          direction: 'column',
          itemWidth: 110,
          itemHeight: 20,
          translateX: 120,
          itemsSpacing: 4,
          symbolSize: 10,
          symbolShape: 'circle',
        },
      ]}
      tooltip={({ id, value, indexValue }) => (
        <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
          <span className="font-semibold">{indexValue}</span> — {id}:{' '}
          <span className="font-bold">{Number(value).toLocaleString('fr-FR')}</span>
        </div>
      )}
    />
  )
}
