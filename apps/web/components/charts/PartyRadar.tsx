'use client'

import { ResponsiveRadar } from '@nivo/radar'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface PartyThematicScore {
  theme: string
  [partyName: string]: string | number
}

interface PartyRadarProps {
  data: PartyThematicScore[]
  parties: Array<{ name: string; color: string }>
}

/**
 * Radar chart showing how each party votes across thematic categories.
 * Data rows = themes, each party is a series.
 */
export function PartyRadar({ data, parties }: PartyRadarProps) {
  return (
    <ResponsiveRadar
      data={data}
      keys={parties.map((p) => p.name)}
      indexBy="theme"
      theme={nivoTheme}
      colors={parties.map((p) => p.color ?? PALETTE.textMuted)}
      valueFormat=">-.1f"
      margin={{ top: 48, right: 80, bottom: 48, left: 80 }}
      borderWidth={2}
      gridLevels={5}
      gridShape="circular"
      gridLabelOffset={16}
      dotSize={6}
      dotBorderWidth={2}
      dotBorderColor={{ from: 'color' }}
      blendMode="normal"
      fillOpacity={0.1}
      motionConfig="slow"
      legends={[
        {
          anchor: 'top-left',
          direction: 'column',
          itemWidth: 100,
          itemHeight: 20,
          itemsSpacing: 4,
          symbolSize: 10,
          symbolShape: 'circle',
        },
      ]}
    />
  )
}
