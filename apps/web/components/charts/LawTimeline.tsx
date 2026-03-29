'use client'

import { Chip } from '@/components/heroui'
import { PALETTE } from '@agora/ui'

interface Stage {
  stage: string
  chamber: string | null
  date: Date | null
}

interface LawTimelineProps {
  stages: Stage[]
  status: string
}

const STAGE_LABELS: Record<string, string> = {
  deposited: 'Dépôt',
  in_committee: 'Commission',
  first_reading_an: '1re lecture AN',
  first_reading_senat: '1re lecture Sénat',
  second_reading_an: '2e lecture AN',
  second_reading_senat: '2e lecture Sénat',
  cmp: 'CMP',
  promulgated: 'Promulguée',
  rejected: 'Rejetée',
}

const STATUS_COLOR: Record<string, 'success' | 'danger' | 'warning' | 'default' | 'primary'> = {
  promulgated: 'success',
  rejected: 'danger',
  withdrawn: 'danger',
  in_progress: 'primary',
  deposited: 'default',
}

/**
 * Horizontal timeline for a law's legislative journey.
 * Pure HeroUI + Tailwind — no external chart library needed for this layout.
 */
export function LawTimeline({ stages, status }: LawTimelineProps) {
  if (stages.length === 0) {
    return <p className="text-sm text-default-400">Aucune étape enregistrée.</p>
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs text-default-400">Statut :</span>
        <Chip size="sm" color={STATUS_COLOR[status] ?? 'default'} variant="flat">
          {STAGE_LABELS[status] ?? status}
        </Chip>
      </div>
      <ol className="relative border-l border-divider pl-6">
        {stages.map((stage, i) => (
          <li key={i} className="mb-4 last:mb-0">
            <div
              className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-surface"
              style={{ backgroundColor: stage.chamber === 'AN' ? PALETTE.primary : stage.chamber === 'Senat' ? PALETTE.danger : PALETTE.textMuted }}
            />
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium text-foreground">
                {STAGE_LABELS[stage.stage] ?? stage.stage}
              </p>
              <div className="flex items-center gap-2">
                {stage.chamber && (
                  <Chip size="sm" variant="bordered" className="text-xs">
                    {stage.chamber}
                  </Chip>
                )}
                {stage.date && (
                  <span className="text-xs text-default-400">
                    {new Date(stage.date).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
