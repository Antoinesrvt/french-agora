'use client'

import { useState } from 'react'
import { HemicycleSvg } from '@/components/charts/HemicycleSvg'
import type { HemicycleSeat } from '@/components/charts/HemicycleSvg'
import { DeputyPanel } from './DeputyPanel'

interface DeputyDetail extends HemicycleSeat {
  photoUrl: string | null
  constituencyLabel: string | null
  groupName: string | null
}

interface HemicycleViewProps {
  seats: HemicycleSeat[]
  deputyDetails: Map<string, DeputyDetail>
  colorBy: 'group' | 'vote'
}

export function HemicycleView({ seats, deputyDetails, colorBy }: HemicycleViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedDeputy = selectedId ? deputyDetails.get(selectedId) ?? null : null

  function handleSeatClick(seat: HemicycleSeat) {
    setSelectedId((prev) => (prev === seat.deputyId ? null : seat.deputyId))
  }

  return (
    <div className="relative">
      <HemicycleSvg
        seats={seats}
        colorBy={colorBy}
        onSeatClick={handleSeatClick}
        selectedDeputyId={selectedId}
      />
      {selectedDeputy && (
        <DeputyPanel deputy={selectedDeputy} onClose={() => setSelectedId(null)} />
      )}
    </div>
  )
}
