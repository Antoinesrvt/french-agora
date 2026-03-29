import { Chip, Card, CardBody } from '@/components/heroui'
import { ScrutinSelect } from './ScrutinSelect'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { Vote } from 'lucide-react'
import { HemicycleSvg } from '@/components/charts/HemicycleSvg'
import { VoteBreakdownBar } from '@/components/charts/VoteBreakdownBar'
import { getScrutins, getScrutinById, getScrutinByGroup, getScrutinDeputyVotes } from '@/lib/queries/votes'
import { getDeputies } from '@/lib/queries/deputies'

interface PageProps {
  searchParams: Promise<{ embed?: string; scrutin_id?: string }>
}

export default async function HemicyclePage({ searchParams }: PageProps) {
  const { scrutin_id } = await searchParams

  const [allScrutins, deputies] = await Promise.all([
    getScrutins(100),
    getDeputies({ isActive: true }),
  ])
  const scrutinId = scrutin_id ?? allScrutins[0]?.id
  const [scrutin, groupBreakdown, deputyVotes] = scrutinId
    ? await Promise.all([
        getScrutinById(scrutinId),
        getScrutinByGroup(scrutinId),
        getScrutinDeputyVotes(scrutinId),
      ])
    : [null, [], []]

  const voteMap = new Map(deputyVotes.map((v) => [v.deputyId, v]))
  const seats = deputies.map((d) => ({
    deputyId: d.id,
    groupColor: d.groupColor ?? null,
    votePosition:
      (voteMap.get(d.id)?.position as 'for' | 'against' | 'abstention' | 'missing') ?? undefined,
  }))

  return (
    <EmbedShell>
      <PageHeader
        title="Hémicycle"
        description="Votes nominatifs à l'Assemblée Nationale"
        source="data.assemblee-nationale.fr"
        actions={
          scrutin && (
            <Chip
              size="sm"
              variant="flat"
              color={
                scrutin.result === 'adopted'
                  ? 'success'
                  : scrutin.result === 'rejected'
                    ? 'danger'
                    : 'default'
              }
            >
              {scrutin.result === 'adopted'
                ? 'Adoptée'
                : scrutin.result === 'rejected'
                  ? 'Rejetée'
                  : scrutin.result}
            </Chip>
          )
        }
      />
      <PageContent>
        {allScrutins.length === 0 ? (
          <EmptyState
            icon={<Vote size={22} />}
            title="Aucun vote enregistré"
            description="Lancez le worker sync-votes pour démarrer la synchronisation."
          />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="max-w-xl">
                <ScrutinSelect scrutins={allScrutins} selectedId={scrutinId} />
              </div>
              {scrutin && (
                <p className="max-w-2xl text-sm font-medium text-foreground leading-snug">
                  {scrutin.title}
                </p>
              )}
            </div>

            {scrutin && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <StatCard label="Pour" value={scrutin.forCount} color="success" />
                  <StatCard label="Contre" value={scrutin.againstCount} color="danger" />
                  <StatCard label="Abstentions" value={scrutin.abstentionCount} color="warning" />
                  <StatCard label="Absents" value={scrutin.missingCount} />
                </div>

                <Card shadow="none" className="border border-divider">
                  <CardBody className="p-5">
                    <p className="mb-4 text-xs font-medium uppercase tracking-widest text-default-400">
                      Vue hémicycle
                    </p>
                    <HemicycleSvg
                      seats={seats}
                      colorBy={deputyVotes.length > 0 ? 'vote' : 'group'}
                    />
                  </CardBody>
                </Card>

                {groupBreakdown.length > 0 && (
                  <Card shadow="none" className="border border-divider">
                    <CardBody className="p-5">
                      <p className="mb-4 text-xs font-medium uppercase tracking-widest text-default-400">
                        Résultats par groupe parlementaire
                      </p>
                      <div className="h-[360px]">
                        <VoteBreakdownBar data={groupBreakdown} />
                      </div>
                    </CardBody>
                  </Card>
                )}
              </>
            )}
          </div>
        )}
      </PageContent>
    </EmbedShell>
  )
}
