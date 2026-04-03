'use client'

import { Chip } from '@/components/heroui'
import { PALETTE } from '@agora/ui'

interface Stage {
  stage: string
  chamber: string | null
  date: Date | null
  durationDays?: number | null
}

interface LawTimelineProps {
  stages: Stage[]
  status: string
}

const STAGE_LABELS: Record<string, string> = {
  // Derived status values (used for the status chip)
  deposited: 'Dépôt',
  in_committee: 'En commission',
  first_reading: '1re lecture',
  second_reading: '2e lecture',
  cmp: 'Commission mixte paritaire',
  promulgated: 'Promulguée',
  rejected: 'Rejetée',
  withdrawn: 'Retirée',
  in_progress: 'En cours',
  // Raw AN codes stored in law_stages.stage
  AN1: '1re lecture — Assemblée nationale',
  AN2: '2e lecture — Assemblée nationale',
  AN20: 'Nouvelle lecture — Assemblée nationale',
  AN21: 'Lecture définitive — Assemblée nationale',
  ANLUNI: 'Lecture unique — Assemblée nationale',
  ANLDEF: 'Lecture définitive — Assemblée nationale',
  ANNLEC: 'Nouvelle lecture — Assemblée nationale',
  SN1: '1re lecture — Sénat',
  SN2: '2e lecture — Sénat',
  SNNLEC: 'Nouvelle lecture — Sénat',
  SNLUNI: 'Lecture unique — Sénat',
  CMP: 'Commission mixte paritaire',
  PROM: 'Promulgation au Journal officiel',
}

/** Maps a raw AN stage code to a human-readable French label */
function stageLabel(code: string): string {
  if (STAGE_LABELS[code]) return STAGE_LABELS[code]
  if (code.endsWith('-DEPOT')) return 'Dépôt du texte'
  if (code.endsWith('-COM')) return 'Examen en commission'
  if (code.endsWith('-DEBSEA')) return 'Séance publique'
  if (code.endsWith('-DEBCOI')) return 'Débat en commission'
  if (code.includes('REJET')) return 'Rejet'
  if (code.includes('PROM')) return 'Promulgation'
  return code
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
          {stageLabel(status)}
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
                {stageLabel(stage.stage)}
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
                {stage.durationDays != null && stage.durationDays > 0 && (
                  <span className="text-xs text-default-300">
                    {stage.durationDays} j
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
