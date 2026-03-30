'use client'

import { Avatar, Chip } from '@/components/heroui'
import { VoteBadge } from '@agora/ui'
import { X, ExternalLink } from 'lucide-react'
import { voteLabel, voteColor } from '@/components/charts/HemicycleSvg'
import type { HemicycleSeat } from '@/components/charts/HemicycleSvg'

interface DeputyDetail extends HemicycleSeat {
  photoUrl: string | null
  constituencyLabel: string | null
  groupName: string | null
}

interface DeputyPanelProps {
  deputy: DeputyDetail
  onClose: () => void
}

export function DeputyPanel({ deputy, onClose }: DeputyPanelProps) {
  const vl = voteLabel(deputy.votePosition)
  const vc = voteColor(deputy.votePosition)
  const fullName = `${deputy.firstName} ${deputy.lastName}`

  return (
    <div
      className="absolute right-0 top-0 z-30 flex h-full w-64 flex-col rounded-xl border border-divider bg-content1 shadow-xl"
      style={{ minHeight: 200 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-divider px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-widest text-default-400">Député·e</p>
        <button
          onClick={onClose}
          className="rounded p-0.5 text-default-400 hover:bg-default-100 hover:text-foreground"
          aria-label="Fermer"
        >
          <X size={14} />
        </button>
      </div>

      {/* Profile */}
      <div className="flex flex-col items-center gap-3 px-4 py-4 text-center">
        <Avatar
          src={deputy.photoUrl ?? undefined}
          name={`${deputy.firstName[0]}${deputy.lastName[0]}`}
          className="h-16 w-16 text-xl"
        />
        <div>
          <p className="font-semibold text-foreground leading-tight">{fullName}</p>
          {deputy.groupName && (
            <Chip
              size="sm"
              variant="flat"
              className="mt-1"
              style={{
                backgroundColor: deputy.groupColor ? `${deputy.groupColor}22` : undefined,
                color: deputy.groupColor ?? undefined,
              }}
            >
              {deputy.groupShortName ?? deputy.groupName}
            </Chip>
          )}
          {deputy.constituencyLabel && (
            <p className="mt-1 text-xs text-default-500">{deputy.constituencyLabel}</p>
          )}
        </div>
      </div>

      {/* Vote on current scrutin */}
      {deputy.votePosition && (
        <div className="border-t border-divider px-4 py-3">
          <p className="mb-2 text-xs text-default-400">Vote sur ce scrutin</p>
          <div className="flex items-center gap-2">
            <VoteBadge position={deputy.votePosition as 'for' | 'against' | 'abstention' | 'missing'} />
            {vl && (
              <span className="text-sm font-medium" style={{ color: vc }}>
                {vl}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Link to full profile */}
      <div className="mt-auto border-t border-divider px-4 py-3">
        <a
          href={`/elus/${deputy.deputyId}`}
          className="flex items-center gap-1.5 text-xs text-primary hover:underline"
        >
          <ExternalLink size={12} />
          Voir la fiche complète
        </a>
      </div>
    </div>
  )
}
