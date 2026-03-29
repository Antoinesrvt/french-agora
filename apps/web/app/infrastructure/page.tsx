import { Chip, Card, CardBody } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { InfraMap } from '@/components/charts/InfraMap'
import { getInfrastructureProjects, getInfrastructureStats } from '@/lib/queries/infrastructure'

interface PageProps {
  searchParams: Promise<{ embed?: string; type?: string; statut?: string }>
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

export default async function InfrastructurePage({ searchParams }: PageProps) {
  const { type, statut } = await searchParams
  

  const [projects, stats] = await Promise.all([
    getInfrastructureProjects({ type: type ?? undefined, status: statut ?? undefined }),
    getInfrastructureStats(),
  ])

  return (
    <EmbedShell title="Carte infrastructure" source="transport.data.gouv.fr">
      <PageHeader
        title="Projets d'infrastructure"
        description="Carte interactive des projets d'infrastructure nationaux"
        source="transport.data.gouv.fr"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Projets total" value={String(stats.total)} />
          <StatCard label="En cours" value={String(stats.inProgress)} color="warning" />
          <StatCard label="Terminés" value={String(stats.completed)} color="success" />
          <StatCard label="Budget total" value={stats.totalBudget} />
        </div>

        {/* Type filter */}
        <div className="flex flex-wrap gap-2">
          <Chip
            as="a"
            href={statut ? `?statut=${statut}` : '?'}
            variant={!type ? 'solid' : 'flat'}
            color={!type ? 'primary' : 'default'}
            className="cursor-pointer"
          >
            Tous les types
          </Chip>
          {Object.entries(TYPE_LABELS).map(([val, label]) => (
            <Chip
              key={val}
              as="a"
              href={`?type=${val}${statut ? `&statut=${statut}` : ''}`}
              variant={type === val ? 'solid' : 'flat'}
              color={type === val ? 'primary' : 'default'}
              className="cursor-pointer"
            >
              {label}
            </Chip>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2">
          <Chip
            as="a"
            href={type ? `?type=${type}` : '?'}
            variant={!statut ? 'solid' : 'flat'}
            color={!statut ? 'primary' : 'default'}
            className="cursor-pointer"
          >
            Tous les statuts
          </Chip>
          {Object.entries(STATUS_LABELS).map(([val, label]) => (
            <Chip
              key={val}
              as="a"
              href={`?statut=${val}${type ? `&type=${type}` : ''}`}
              variant={statut === val ? 'solid' : 'flat'}
              color={statut === val ? 'primary' : 'default'}
              className="cursor-pointer"
            >
              {label}
            </Chip>
          ))}
        </div>

        {/* Map */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                {projects.length} projet{projects.length > 1 ? 's' : ''}
                {type ? ` · ${TYPE_LABELS[type]}` : ''}
                {statut ? ` · ${STATUS_LABELS[statut]}` : ''}
              </p>
            </div>
            <InfraMap projects={projects} />
          </CardBody>
        </Card>
      </PageContent>
    </EmbedShell>
  )
}
