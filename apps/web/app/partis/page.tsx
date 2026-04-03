import { Chip, Card, CardBody } from '@/components/heroui'
import { EmbedShell, PALETTE } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { PartyChord } from '@/components/charts/PartyChord'
import { getPartyAllianceMatrix } from '@/lib/queries/votes'
import { getGroupStats } from '@/lib/queries/deputies'

interface PageProps {
  searchParams: Promise<{ embed?: string; periode?: string }>
}

const PERIODS = [
  { label: '3 mois', value: '3m', days: 90 },
  { label: '6 mois', value: '6m', days: 180 },
  { label: '12 mois', value: '12m', days: 365 },
]

export default async function PartisPage({ searchParams }: PageProps) {
  const { embed, periode = '6m' } = await searchParams
  const isEmbed = embed === 'true'

  const periodConfig = PERIODS.find((p) => p.value === periode) ?? PERIODS[1]!

  const [allianceRows, groups] = await Promise.all([
    getPartyAllianceMatrix(periodConfig.days),
    getGroupStats(),
  ])

  const activeGroups = groups.filter((g) => g.isActive && g.deputyCount > 0)

  // Radar data requires thematic vote scoring — not yet implemented
  // Removed Math.random() placeholder to avoid misleading users

  // db.execute returns a postgres RowList (array-like); cast safely
  const rows: Record<string, unknown>[] = Array.isArray(allianceRows)
    ? (allianceRows as Record<string, unknown>[])
    : ((allianceRows as { rows?: Record<string, unknown>[] }).rows ?? [])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chordData = rows.filter((r) => r.group_a && r.group_b) as any[]

  return (
    <EmbedShell naked={isEmbed} title="Alliances & cohérence de vote" source="data.assemblee-nationale.fr">
      <PageHeader
        title="Alliances & cohérence de vote"
        description="Qui vote avec qui ? Analyse des coalitions par période."
        source="data.assemblee-nationale.fr"
      />

      <PageContent className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <Chip
              key={p.value}
              as="a"
              href={`?periode=${p.value}`}
              variant={periode === p.value ? 'solid' : 'flat'}
              color={periode === p.value ? 'primary' : 'default'}
              className="cursor-pointer"
            >
              {p.label}
            </Chip>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {activeGroups.slice(0, 10).map((g) => (
            <Card key={g.slug} shadow="none" className="border border-divider">
              <CardBody className="gap-1 p-4">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: g.color ?? PALETTE.textMuted }}
                  />
                  <p className="truncate text-xs font-semibold text-foreground">{g.shortName ?? g.name}</p>
                </div>
                <p className="text-xs text-default-500">{g.deputyCount} députés</p>
              </CardBody>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Convergence de vote</p>
              <p className="text-xs text-default-500">
                Épaisseur du lien = % de scrutins votés dans le même sens sur les {periodConfig.days} derniers jours
              </p>
              <div className="h-[420px] w-full">
                {chordData.length > 0 ? (
                  <PartyChord data={chordData} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">
                    Données insuffisantes
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Positionnement thématique</p>
              <p className="text-xs text-default-500">
                % de votes POUR par grande thématique législative — 5 premiers groupes
              </p>
              <div className="flex h-[420px] w-full flex-col items-center justify-center gap-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-default-100 text-default-400">
                  <span className="text-xl">📊</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Bientôt disponible</p>
                  <p className="mt-1 max-w-xs text-xs text-default-400">
                    Le positionnement thématique nécessite un croisement entre les votes nominatifs et les thèmes des lois. Cette fonctionnalité est en cours de développement.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </PageContent>
    </EmbedShell>
  )
}
