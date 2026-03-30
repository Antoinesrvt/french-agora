import { notFound } from 'next/navigation'
import { Avatar, Card, CardBody, Chip } from '@/components/heroui'
import { ContractsTable } from './ContractsTable'
import { EmbedShell, VoteBadge } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { getDeputies } from '@/lib/queries/deputies'
import { getDeputyVoteHistory } from '@/lib/queries/votes'
import { getProcurementContracts } from '@/lib/queries/procurement'
import { getInfrastructureProjects } from '@/lib/queries/infrastructure'

interface PageProps {
  params: Promise<{ code: string }>
  searchParams: Promise<{ embed?: string }>
}

function formatAmount(n: string | number | null): string {
  const v = n != null ? Number(n) : null
  if (!v) return '—'
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

export default async function CirconscriptionPage({ params, searchParams }: PageProps) {
  const { code } = await params
  await searchParams


  const deputies = await getDeputies({ constituencyCode: code })
  const deputy = deputies[0]

  if (!deputy) notFound()

  const deptCode = code.slice(0, 2)

  const [voteHistory, contracts, infraProjects] = await Promise.all([
    getDeputyVoteHistory(deputy.id, 10),
    getProcurementContracts({ region: deptCode, limit: 10 }),
    getInfrastructureProjects({ region: deptCode }),
  ])

  const fullName = `${deputy.firstName} ${deputy.lastName}`

  return (
    <EmbedShell
      title={`Circonscription ${code}`}
      source="INSEE + AN + DECP"
     
    >
      <PageHeader
        title={`Circonscription ${code}`}
        description={`Député(e) : ${fullName}`}
        source="INSEE + AN + DECP"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Deputy card */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="flex flex-row items-center gap-4 p-5">
            <Avatar
              src={deputy.photoUrl ?? undefined}
              name={`${deputy.firstName[0]}${deputy.lastName[0]}`}
              className="h-16 w-16 text-lg"
            />
            <div className="flex-1">
              <p className="font-bold text-foreground">{fullName}</p>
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
            </div>
            <Chip
              as="a"
              href={`/elus/${deputy.id}`}
              variant="flat"
              color="primary"
              className="cursor-pointer"
            >
              Fiche complète
            </Chip>
          </CardBody>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Votes récents" value={String(voteHistory.length)} />
          <StatCard label="Marchés locaux" value={String(contracts.length)} />
          <StatCard label="Projets infra" value={String(infraProjects.length)} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent votes */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Votes récents du député</p>
              {voteHistory.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {voteHistory.map((v) => (
                    <div key={v.scrutinId} className="flex items-center justify-between gap-2 text-sm">
                      <span className="line-clamp-2 flex-1 text-default-700">{v.title}</span>
                      <VoteBadge position={v.position as 'for' | 'against' | 'abstention' | 'missing'} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-default-400">Aucun vote enregistré</p>
              )}
            </CardBody>
          </Card>

          {/* Local infrastructure */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Projets d'infrastructure locaux</p>
              {infraProjects.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {infraProjects.slice(0, 8).map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="line-clamp-1 flex-1 text-default-700">{p.name}</span>
                      <div className="flex items-center gap-1">
                        <Chip size="sm" variant="flat">{p.type}</Chip>
                        {p.budgetAllocated && (
                          <span className="text-xs text-default-500">{formatAmount(p.budgetAllocated)}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-default-400">Aucun projet répertorié dans ce département</p>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Procurement contracts */}
        {contracts.length > 0 && (
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Marchés publics locaux récents</p>
              <ContractsTable contracts={contracts} />
            </CardBody>
          </Card>
        )}
      </PageContent>
    </EmbedShell>
  )
}
