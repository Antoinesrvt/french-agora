'use client'

import { ResponsiveChord } from '@nivo/chord'
import { nivoTheme } from '@/lib/nivo-theme'

interface AllianceLink {
  group_a: string
  name_a: string
  color_a: string
  group_b: string
  name_b: string
  color_b?: string | null
  co_votes: number
}

interface PartyChordProps {
  data: AllianceLink[]
}

/**
 * Chord diagram showing inter-party voting alliances.
 * Converts flat pair list to Nivo's matrix format.
 */
export function PartyChord({ data }: PartyChordProps) {
  // Build sorted unique party list
  const partyMap = new Map<string, { name: string; color: string }>()
  for (const link of data) {
    partyMap.set(link.group_a, { name: link.name_a, color: link.color_a })
    partyMap.set(link.group_b, { name: link.name_b, color: link.color_b ?? '#aaa' })
  }
  const parties = Array.from(partyMap.entries()).map(([id, meta]) => ({ id, ...meta }))
  const n = parties.length

  // Build n×n matrix
  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0))
  const idx = new Map(parties.map((p, i) => [p.id, i]))

  for (const link of data) {
    const a = idx.get(link.group_a)
    const b = idx.get(link.group_b)
    if (a !== undefined && b !== undefined) {
      matrix[a]![b] = Number(link.co_votes)
      matrix[b]![a] = Number(link.co_votes)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chordProps = { matrix, keys: parties.map((p) => p.name) } as any

  return (
    <ResponsiveChord
      {...chordProps}
      theme={nivoTheme}
      colors={parties.map((p) => p.color ?? '#aaa')}
      margin={{ top: 60, right: 60, bottom: 60, left: 60 }}
      padAngle={0.02}
      innerRadiusRatio={0.96}
      innerRadiusOffset={0.02}
      arcOpacity={0.9}
      arcHoverOthersOpacity={0.25}
      ribbonOpacity={0.5}
      ribbonHoverOthersOpacity={0.1}
      labelOffset={12}
      labelRotation={-90}
      motionConfig="slow"
    />
  )
}
