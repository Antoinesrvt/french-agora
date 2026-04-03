import { notFound } from 'next/navigation'
import { Avatar, Card, CardBody, Chip, Divider } from '@/components/heroui'
import { EmbedShell, VoteBadge } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { getDeputyById, getDeputyPresenceRate } from '@/lib/queries/deputies'
import { getDeputyVoteHistory } from '@/lib/queries/votes'
import { getDeclarationByDeputyId } from '@/lib/queries/hatvp'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ embed?: string }>
}

export default async function EluDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  const [deputy, presenceRate, voteHistory, declaration] = await Promise.all([
    getDeputyById(id),
    getDeputyPresenceRate(id),
    getDeputyVoteHistory(id, 20),
    getDeclarationByDeputyId(id),
  ])

  if (!deputy) notFound()

  const fullName = `${deputy.firstName} ${deputy.lastName}`

  return (
    <EmbedShell naked={isEmbed} title={fullName} source="HATVP + data.assemblee-nationale.fr">
      <PageHeader
        title={fullName}
        description={deputy.groupName ?? undefined}
        source="HATVP + data.assemblee-nationale.fr"
        lastUpdated={
          deputy.updatedAt ? new Date(deputy.updatedAt).toLocaleDateString('fr-FR') : undefined
        }
        back={{ href: '/elus', label: 'Transparence des élus' }}
      />

      <PageContent>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Profile card */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="items-center gap-4 p-6 text-center">
              <Avatar
                src={deputy.photoUrl ?? undefined}
                name={`${deputy.firstName[0]}${deputy.lastName[0]}`}
                className="h-24 w-24 text-2xl"
              />
              <div>
                <p className="text-lg font-bold text-foreground">{fullName}</p>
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
              <Divider />
              <div className="flex w-full flex-col gap-2 text-sm">
                {(deputy.constituencyLabel || deputy.constituencyCode) && (
                  <div className="flex justify-between gap-2">
                    <span className="text-default-500 shrink-0">Circonscription</span>
                    <span className="font-medium text-right">
                      {deputy.constituencyLabel ?? deputy.constituencyCode}
                    </span>
                  </div>
                )}
                {deputy.birthDate && (
                  <div className="flex justify-between">
                    <span className="text-default-500">Né(e) le</span>
                    <span className="font-medium">
                      {new Date(deputy.birthDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
                {deputy.legislature && (
                  <div className="flex justify-between">
                    <span className="text-default-500">Législature</span>
                    <span className="font-medium">{deputy.legislature}e</span>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Stats + votes */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard
                label="Taux de présence"
                value={presenceRate !== null ? `${presenceRate} %` : '—'}
                color={
                  presenceRate !== null
                    ? presenceRate >= 70
                      ? 'success'
                      : presenceRate >= 40
                        ? 'warning'
                        : 'danger'
                    : undefined
                }
              />
              <StatCard label="Votes récents" value={String(voteHistory.length)} />
              {declaration?.patrimoineEstimate != null && (
                <StatCard
                  label="Patrimoine déclaré"
                  value={Number(declaration.patrimoineEstimate).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' €'}
                />
              )}
              {declaration?.declaredAt && declaration?.patrimoineEstimate == null && (
                <StatCard
                  label="Déclaration HATVP"
                  value={new Date(declaration.declaredAt).getFullYear().toString()}
                />
              )}
            </div>

            {/* Vote history */}
            <Card shadow="none" className="border border-divider">
              <CardBody className="gap-3 p-6">
                <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                  Historique de votes récents
                </p>
                {voteHistory.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {voteHistory.map((v) => (
                      <div
                        key={v.scrutinId}
                        className="flex items-start justify-between gap-2 rounded-lg p-2 transition-colors hover:bg-default-50"
                      >
                        <a
                          href={`/hemicycle?scrutin_id=${v.scrutinId}`}
                          className="line-clamp-2 flex-1 text-xs text-default-700 hover:text-primary"
                          title="Voir ce vote dans l'hémicycle"
                        >
                          {v.title}
                        </a>
                        <div className="shrink-0">
                          <VoteBadge position={v.position as 'for' | 'against' | 'abstention' | 'missing'} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-default-400">Aucun vote enregistré</p>
                )}
              </CardBody>
            </Card>

            {/* HATVP interests */}
            {declaration?.interests && declaration.interests.length > 0 && (
              <Card shadow="none" className="border border-divider">
                <CardBody className="gap-3 p-6">
                  <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                    Intérêts déclarés (HATVP
                    {declaration.declaredAt
                      ? ` — ${new Date(declaration.declaredAt).getFullYear()}`
                      : ''}
                    )
                  </p>
                  <div className="flex flex-col gap-2">
                    {(declaration.interests as unknown as Array<{ category: string; description: string }>).map(
                      (interest, i) => (
                        <div key={i} className="rounded-lg border border-divider p-3">
                          <Chip size="sm" variant="flat" color="warning" className="mb-1">
                            {interest.category}
                          </Chip>
                          <p className="text-xs text-default-600">{interest.description}</p>
                        </div>
                      ),
                    )}
                  </div>
                </CardBody>
              </Card>
            )}
          </div>
        </div>
      </PageContent>
    </EmbedShell>
  )
}
