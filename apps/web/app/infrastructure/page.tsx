import { Card, CardBody, Chip } from '@/components/heroui'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { Info } from 'lucide-react'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { InfraTypeBar } from '@/components/charts/InfraTypeBar'
import { InfraRegionBar } from '@/components/charts/InfraRegionBar'
import {
  getInfrastructureProjects,
  getInfrastructureStats,
  getInfrastructureByType,
  getInfrastructureByRegion,
} from '@/lib/queries/infrastructure'

interface PageProps {
  searchParams: Promise<{ embed?: string; type?: string; statut?: string; region?: string }>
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

const STATUS_LABELS: Record<string, string> = {
  in_progress: 'En cours',
  planned: 'Planifié',
  completed: 'Terminé',
  suspended: 'Suspendu',
  abandoned: 'Abandonné',
}

const TYPE_COLOR: Record<string, 'success' | 'primary' | 'warning' | 'default'> = {
  energy: 'success',
  digital: 'primary',
  housing: 'warning',
}

function formatBudget(n: number | null | undefined): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M€`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k€`
  return `${n.toLocaleString('fr-FR')} €`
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

export default async function InfrastructurePage({ searchParams }: PageProps) {
  const { embed, type, statut, region } = await searchParams
  const isEmbed = embed === 'true'

  const [projects, stats, byType, byRegion] = await Promise.all([
    getInfrastructureProjects({
      type: type ?? undefined,
      status: statut ?? undefined,
      region: region ?? undefined,
      limit: 50,
    }),
    getInfrastructureStats(),
    getInfrastructureByType(),
    getInfrastructureByRegion(),
  ])

  return (
    <EmbedShell naked={isEmbed} title="France Relance — Programmes d'investissement" source="data.economie.gouv.fr">
      <PageHeader
        title="Programmes d'investissement"
        description="France Relance — Ecologie, Compétitivité, Cohésion (2020-2022)"
        source="Plan France Relance 2020-2022 — data.economie.gouv.fr"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Info banner */}
        <div className="flex items-start gap-3 rounded-lg border border-default-200 bg-default-50 px-4 py-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-xs text-default-600">
            Ces données proviennent du programme <strong>France Relance</strong> (2020–2022), plan de relance
            économique post-COVID. Tous les programmes affichés sont terminés. Des données d'investissements plus
            récents seront intégrées prochainement.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Programmes total" value={String(stats.total)} />
          <StatCard label="En cours" value={String(stats.inProgress)} color="warning" />
          <StatCard label="Terminés" value={String(stats.completed)} color="success" />
          <StatCard label="Budget total" value={stats.totalBudget} />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            param="type"
            allLabel="Tous les volets"
            currentValue={type}
            options={Object.entries(TYPE_LABELS).map(([val, label]) => ({ value: val, label }))}
            className="w-48"
          />
          <FilterSelect
            param="statut"
            allLabel="Tous les statuts"
            currentValue={statut}
            options={Object.entries(STATUS_LABELS).map(([val, label]) => ({ value: val, label }))}
            className="w-44"
          />
          <FilterSelect
            param="region"
            allLabel="Toutes les régions"
            currentValue={region}
            options={Object.entries(REGION_NAMES).map(([val, label]) => ({ value: val, label }))}
            className="w-52"
          />
        </div>

        {/* Section header */}
        <div style={{ borderLeft: '3px solid var(--france-blue)', paddingLeft: '12px' }}>
          <h2 className="text-sm font-semibold text-foreground">Répartition des investissements</h2>
          <p className="mt-0.5 text-xs text-default-500">Ventilation du budget par volet thématique et par région</p>
        </div>

        {/* Charts side by side */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Budget by type */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Budget alloué par volet</p>
              <div className="h-[280px] w-full">
                {byType.length > 0 ? (
                  <InfraTypeBar
                    data={byType.map((r) => ({
                      type: r.type,
                      projectCount: r.projectCount,
                      totalBudget: Number(r.totalBudget),
                    }))}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">Aucune donnée</div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Budget by region */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Budget alloué par région</p>
              <div className="h-[280px] w-full">
                {byRegion.length > 0 ? (
                  <InfraRegionBar data={byRegion} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">Aucune donnée</div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Top programmes table */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-3 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">
              Top programmes par budget ({projects.length} affichés)
            </p>
            <div className="overflow-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-divider">
                    <th className="pb-2 text-left font-medium text-default-400">Mesure</th>
                    <th className="pb-2 text-left font-medium text-default-400">Volet</th>
                    <th className="pb-2 text-left font-medium text-default-400">Région</th>
                    <th className="pb-2 text-right font-medium text-default-400">Budget</th>
                    <th className="pb-2 text-right font-medium text-default-400"></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.slice(0, 20).map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-divider/50 last:border-0 hover:bg-default-50 transition-colors"
                    >
                      <td className="max-w-[200px] truncate py-2 pr-2 text-foreground">
                        <a href={`/infrastructure/${p.id}`} className="hover:text-primary transition-colors">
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
                      <td className="py-2 pr-2 text-default-400">
                        {p.region ? (REGION_NAMES[p.region] ?? p.region) : '—'}
                      </td>
                      <td className="py-2 pr-2 text-right font-medium text-foreground">
                        {formatBudget(p.budgetAllocated != null ? Number(p.budgetAllocated) : null)}
                      </td>
                      <td className="py-2 text-right">
                        <Chip
                          as="a"
                          href={`/infrastructure/${p.id}`}
                          size="sm"
                          variant="flat"
                          color="primary"
                          className="cursor-pointer"
                        >
                          Voir
                        </Chip>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Info banner */}
            <div className="mt-2 rounded-lg border border-default-200 bg-default-50 px-4 py-3 text-xs text-default-500">
              Ces données couvrent la période France Relance (2020–2022). Certains programmes ne disposent pas de données géographiques précises.
            </div>
          </CardBody>
        </Card>
      </PageContent>
    </EmbedShell>
  )
}
