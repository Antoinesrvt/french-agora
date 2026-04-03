import { notFound } from 'next/navigation'
import { Card, CardBody, Chip } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import {
  getInfrastructureById,
  getInfrastructureRegionStats,
  getInfrastructureRelated,
} from '@/lib/queries/infrastructure'
import { ExternalLink } from 'lucide-react'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ embed?: string }>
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

const TYPE_COLOR: Record<string, 'success' | 'primary' | 'warning' | 'default'> = {
  energy: 'success',
  digital: 'primary',
  housing: 'warning',
}

const VOLET_LABELS: Record<string, string> = {
  energy: 'Écologie',
  rail: 'Écologie',
  road: 'Écologie',
  water: 'Écologie',
  digital: 'Compétitivité',
  housing: 'Cohésion',
  other: 'Cohésion',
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

function formatBudget(n: number | null | undefined): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M€`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k€`
  return `${n.toLocaleString('fr-FR')} €`
}

export default async function InfrastructureDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  const project = await getInfrastructureById(id)
  if (!project) notFound()

  const regionCode = project.region ?? ''
  const regionName = regionCode ? (REGION_NAMES[regionCode] ?? regionCode) : '—'

  const [regionStats, relatedProjects] = await Promise.all([
    regionCode ? getInfrastructureRegionStats(regionCode) : null,
    regionCode ? getInfrastructureRelated(id, regionCode, project.type) : [],
  ])

  const budgetNum = project.budgetAllocated != null ? (Number(project.budgetAllocated) || null) : null
  const typeLabel = TYPE_LABELS[project.type] ?? project.type
  const typeColor = TYPE_COLOR[project.type] ?? 'default'
  const voletLabel = VOLET_LABELS[project.type] ?? 'Cohésion'

  return (
    <EmbedShell naked={isEmbed} title={project.name} source="data.economie.gouv.fr">
      <PageHeader
        title={project.name}
        description="Programme France Relance 2020–2022"
        source="data.economie.gouv.fr"
        back={{ href: '/infrastructure', label: 'Programmes d\'investissement' }}
        actions={
          <Chip size="sm" variant="flat" color={typeColor}>
            {typeLabel}
          </Chip>
        }
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Budget alloué" value={formatBudget(budgetNum)} />
          <StatCard label="Volet" value={voletLabel} />
          <StatCard label="Région" value={regionName} />
          <StatCard label="Période" value="2020 – 2022" />
        </div>

        {/* Two-column detail grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left: Programme details */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Détails du programme
              </p>
              <div className="flex flex-col gap-3 text-sm">
                {/* Description */}
                <div>
                  <p className="mb-1 text-xs text-default-400">Description</p>
                  <p className="text-foreground leading-relaxed">
                    {project.description
                      ? project.description
                      : `Programme France Relance — Volet ${typeLabel}`}
                  </p>
                </div>

                <div className="border-t border-divider pt-3 flex flex-col gap-2">
                  {/* Mesure */}
                  <div className="flex items-start justify-between gap-3">
                    <span className="shrink-0 text-default-500">Mesure</span>
                    <span className="text-right font-medium text-foreground">{project.name}</span>
                  </div>

                  {/* Type */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-default-500">Type</span>
                    <Chip size="sm" variant="flat" color={typeColor}>
                      {typeLabel}
                    </Chip>
                  </div>

                  {/* Commune */}
                  {project.commune && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-default-500">Commune</span>
                      <span className="font-medium text-foreground">{project.commune}</span>
                    </div>
                  )}

                  {/* Source ID */}
                  {project.sourceId && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-default-500">Identifiant source</span>
                      <a
                        href={`https://www.data.gouv.fr/fr/datasets/${project.sourceId}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary text-xs hover:underline"
                      >
                        {project.sourceId}
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Right: Regional context */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Contexte régional
              </p>
              <div className="flex flex-col gap-3 text-sm">
                {/* Region name prominently */}
                <div>
                  <p className="text-2xl font-bold text-foreground">{regionName}</p>
                  <p className="text-xs text-default-400">Région</p>
                </div>

                {regionStats && (
                  <div className="border-t border-divider pt-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-default-500">Programmes France Relance</span>
                      <span className="font-semibold text-foreground">
                        {regionStats.projectCount.toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-default-500">Budget total région</span>
                      <span className="font-semibold text-foreground">
                        {regionStats.totalBudgetFormatted}
                      </span>
                    </div>
                  </div>
                )}

                {regionCode && (
                  <div className="border-t border-divider pt-3 flex flex-col gap-2">
                    <a
                      href={`/marches?region=${regionCode}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-white"
                    >
                      Voir les marchés publics de cette région
                    </a>
                    <a
                      href={`/infrastructure?region=${regionCode}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-divider px-4 py-2 text-xs font-medium text-default-600 transition-colors hover:bg-default-100"
                    >
                      Voir tous les programmes de cette région
                    </a>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Related programmes table */}
        {relatedProjects.length > 0 && (
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Autres programmes France Relance dans la même région
              </p>
              <div className="overflow-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-divider">
                      <th className="pb-2 text-left font-medium text-default-400">Mesure</th>
                      <th className="pb-2 text-left font-medium text-default-400">Type</th>
                      <th className="pb-2 text-right font-medium text-default-400">Budget</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatedProjects.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-divider/50 last:border-0 hover:bg-default-50 transition-colors"
                      >
                        <td className="max-w-[260px] truncate py-2 pr-2 text-foreground">
                          <a
                            href={`/infrastructure/${p.id}`}
                            className="hover:text-primary transition-colors"
                          >
                            {p.name}
                          </a>
                        </td>
                        <td className="py-2 pr-2">
                          <Chip
                            size="sm"
                            variant="flat"
                            color={TYPE_COLOR[p.type] ?? 'default'}
                          >
                            {TYPE_LABELS[p.type] ?? p.type}
                          </Chip>
                        </td>
                        <td className="py-2 text-right font-medium text-foreground">
                          {formatBudget(p.budgetAllocated != null ? Number(p.budgetAllocated) : null)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}
      </PageContent>
    </EmbedShell>
  )
}
