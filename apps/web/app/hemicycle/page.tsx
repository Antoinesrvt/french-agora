import { Chip, Card, CardBody, Button } from '@/components/heroui'
import { ScrutinSelect } from './ScrutinSelect'
import { HemicycleView } from './HemicycleView'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { VoteBreakdownBar } from '@/components/charts/VoteBreakdownBar'
import { getScrutins, getScrutinById, getScrutinByGroup, getScrutinDeputyVotes } from '@/lib/queries/votes'
import { getDeputies } from '@/lib/queries/deputies'
import { List } from 'lucide-react'

interface PageProps {
  searchParams: Promise<{ embed?: string; scrutin_id?: string }>
}

const POLITICAL_ORDER: Array<[string, number]> = [
  ['LFI', 0], ['NFP', 0], ['insoumis', 0],
  ['GDR', 1], ['gauche démocrate', 1],
  ['Eco', 2], ['vert', 2], ['NUPES', 2],
  ['SOC', 3], ['socialist', 3],
  ['LIOT', 4], ['libertés', 4], ['indépendants', 4],
  ['Dem', 5], ['MoDem', 5], ['modem', 5], ['démocrat', 5],
  ['HOR', 6], ['horizon', 6],
  ['RE', 7], ['renaissance', 7], ['ensemble', 7],
  ['UDR', 8], ['droite', 8],
  ['RN', 9], ['national', 9],
  ['NI', 99], ['non-inscrit', 99],
]

function getPoliticalOrder(shortName: string | null, name: string | null): number {
  const text = ((shortName ?? '') + ' ' + (name ?? '')).toLowerCase()
  for (const [keyword, order] of POLITICAL_ORDER) {
    if (text.includes(keyword.toLowerCase())) return order
  }
  return 50
}

export default async function HemicyclePage({ searchParams }: PageProps) {
  const { embed, scrutin_id } = await searchParams
  const isEmbed = embed === 'true'

  const [allScrutins, deputies] = await Promise.all([
    getScrutins(100),
    getDeputies({ isActive: true }),
  ])

  // Only load scrutin data when explicitly requested — default is group color view
  const scrutinId = scrutin_id ?? null
  const [scrutin, groupBreakdown, deputyVotes] = scrutinId
    ? await Promise.all([
        getScrutinById(scrutinId),
        getScrutinByGroup(scrutinId),
        getScrutinDeputyVotes(scrutinId),
      ])
    : [null, [], []]

  const voteMap = new Map(deputyVotes.map((v) => [v.deputyId, v]))

  const sortedDeputies = [...deputies].sort((a, b) => {
    const oa = getPoliticalOrder(a.groupShortName, a.groupName)
    const ob = getPoliticalOrder(b.groupShortName, b.groupName)
    if (oa !== ob) return oa - ob
    return a.lastName.localeCompare(b.lastName)
  })

  const seats = sortedDeputies.map((d) => ({
    deputyId: d.id,
    firstName: d.firstName,
    lastName: d.lastName,
    slug: d.slug,
    groupShortName: d.groupShortName ?? null,
    groupColor: d.groupColor ?? null,
    politicalOrder: getPoliticalOrder(d.groupShortName, d.groupName),
    votePosition:
      (voteMap.get(d.id)?.position as 'for' | 'against' | 'abstention' | 'missing') ?? undefined,
  }))

  const deputyDetails = new Map(
    sortedDeputies.map((d) => [
      d.id,
      {
        deputyId: d.id,
        firstName: d.firstName,
        lastName: d.lastName,
        slug: d.slug,
        groupShortName: d.groupShortName ?? null,
        groupName: d.groupName ?? null,
        groupColor: d.groupColor ?? null,
        politicalOrder: getPoliticalOrder(d.groupShortName, d.groupName),
        photoUrl: d.photoUrl ?? null,
        constituencyLabel: d.constituencyLabel ?? null,
        votePosition:
          (voteMap.get(d.id)?.position as 'for' | 'against' | 'abstention' | 'missing') ?? undefined,
      },
    ]),
  )

  return (
    <EmbedShell naked={isEmbed}>
      <PageHeader
        title="Hémicycle"
        description="Votes nominatifs à l'Assemblée Nationale"
        source="data.assemblee-nationale.fr"
        actions={
          <div className="flex items-center gap-2">
            {scrutin && (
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
            )}
            <Button
              as="a"
              href="/elus"
              size="sm"
              variant="flat"
              startContent={<List size={14} />}
            >
              Liste des élus
            </Button>
          </div>
        }
      />
      <PageContent className="flex flex-col gap-6">
        {/* Scrutin selector — optional; default shows deputies by group */}
        <div className="flex flex-col gap-2">
          <div className="max-w-xl">
            <ScrutinSelect scrutins={allScrutins} selectedId={scrutinId ?? undefined} />
          </div>
          {scrutin ? (
            <div className="flex flex-col gap-1 max-w-2xl">
              <p className="text-sm font-medium text-foreground leading-snug">
                {scrutin.title}
              </p>
              {scrutin.description && (
                <p className="text-xs text-default-500 leading-relaxed">
                  {scrutin.description}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-default-400">
              Vue par groupe parlementaire — sélectionnez un scrutin pour voir les votes individuels
            </p>
          )}
        </div>

        {scrutin && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Pour" value={scrutin.forCount} color="success" />
            <StatCard label="Contre" value={scrutin.againstCount} color="danger" />
            <StatCard label="Abstentions" value={scrutin.abstentionCount} color="warning" />
            <StatCard label="Absents" value={scrutin.missingCount} />
          </div>
        )}

        <Card shadow="none" className="border border-divider">
          <CardBody className="p-5">
            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-default-400">
              {scrutinId
                ? 'Coloré par vote — cliquer un siège pour voir le député'
                : 'Coloré par groupe parlementaire (gauche → droite) — cliquer un siège pour voir le député'}
            </p>
            <HemicycleView
              seats={seats}
              deputyDetails={deputyDetails}
              colorBy={scrutinId && deputyVotes.length > 0 ? 'vote' : 'group'}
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
      </PageContent>
    </EmbedShell>
  )
}
