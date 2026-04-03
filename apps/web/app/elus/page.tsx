import { Chip, Button, Card, CardBody } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { SearchInput } from '@/components/ui/SearchInput'
import { ElusTable } from './ElusTable'
import { getDeputies, getDeputyCount, getGroupStats } from '@/lib/queries/deputies'
import { getDeputyPatrimoineRanking } from '@/lib/queries/hatvp'
import { LayoutGrid, TrendingUp } from 'lucide-react'

const PAGE_SIZE = 50

interface PageProps {
  searchParams: Promise<{ embed?: string; groupe?: string; q?: string; page?: string }>
}

export default async function ElusPage({ searchParams }: PageProps) {
  const { embed, groupe, q, page: pageParam } = await searchParams
  const isEmbed = embed === 'true'
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const offset = (page - 1) * PAGE_SIZE

  const [deputies, totalCount, groups, patrimoineRanking] = await Promise.all([
    getDeputies({ groupSlug: groupe ?? undefined, search: q ?? undefined, limit: PAGE_SIZE, offset }),
    getDeputyCount({ groupSlug: groupe ?? undefined, search: q ?? undefined }),
    getGroupStats(),
    getDeputyPatrimoineRanking(10),
  ])
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  const activeGroups = groups.filter((g) => g.isActive && g.deputyCount > 0)
  const totalDeputies = groups.reduce((a, g) => a + (g.isActive ? g.deputyCount : 0), 0)

  return (
    <EmbedShell naked={isEmbed} title="Transparence des élus" source="HATVP + data.assemblee-nationale.fr">
      <PageHeader
        title="Transparence des élus"
        description="Patrimoine, votes, intérêts déclarés — croisement HATVP × AN"
        source="HATVP + data.assemblee-nationale.fr"
        actions={
          <Button
            as="a"
            href="/hemicycle"
            size="sm"
            variant="flat"
            startContent={<LayoutGrid size={14} />}
          >
            Vue hémicycle
          </Button>
        }
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Députés actifs" value={totalDeputies} />
          <StatCard label="Groupes parlementaires" value={activeGroups.length} />
        </div>

        {/* Search + group filter */}
        <div className="flex flex-col gap-3">
          <SearchInput param="q" placeholder="Rechercher un député…" className="max-w-xs" />
          <div className="flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Chip
              as="a"
              href={q ? `?q=${q}` : '?'}
              variant={!groupe ? 'solid' : 'flat'}
              color={!groupe ? 'primary' : 'default'}
              className="shrink-0 cursor-pointer"
            >
              Tous les groupes
            </Chip>
            {activeGroups.map((g) => (
              <Chip
                key={g.slug}
                as="a"
                href={q ? `?groupe=${g.slug}&q=${q}` : `?groupe=${g.slug}`}
                variant={groupe === g.slug ? 'solid' : 'flat'}
                color={groupe === g.slug ? 'primary' : 'default'}
                className="shrink-0 cursor-pointer"
                style={groupe === g.slug ? {} : { borderColor: g.color ?? undefined }}
              >
                {g.shortName ?? g.name}
                <span className="ml-1 text-default-400">({g.deputyCount})</span>
              </Chip>
            ))}
          </div>
        </div>

        {/* Patrimoine ranking — only shown when HATVP data is available */}
        {patrimoineRanking.length > 0 && (
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-5">
              <div className="flex items-center gap-2">
                <TrendingUp size={14} className="text-default-400" />
                <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                  Patrimoine déclaré (HATVP) — Top 10
                </p>
              </div>
              <div className="flex flex-col divide-y divide-divider">
                {patrimoineRanking.map((r, i) => (
                  <div key={r.deputyId ?? i} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs text-default-300 w-4 shrink-0">{i + 1}</span>
                      {r.deputyId ? (
                        <a
                          href={`/elus/${r.deputyId}`}
                          className="text-sm font-medium text-foreground hover:text-primary truncate"
                        >
                          {r.firstName} {r.lastName}
                        </a>
                      ) : (
                        <span className="text-sm font-medium text-foreground truncate">
                          {r.firstName} {r.lastName}
                        </span>
                      )}
                      {r.groupShortName && (
                        <Chip
                          size="sm"
                          variant="flat"
                          className="shrink-0"
                          style={{ backgroundColor: r.groupColor ? `${r.groupColor}22` : undefined, color: r.groupColor ?? undefined }}
                        >
                          {r.groupShortName}
                        </Chip>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-foreground shrink-0">
                      {Number(r.patrimoineEstimate).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
                    </span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Result count + table */}
        <div className="flex flex-col gap-2">
          {(q || groupe) && (
            <p className="text-xs text-default-400">
              {totalCount.toLocaleString('fr-FR')} résultat{totalCount !== 1 ? 's' : ''}
              {q && <> pour «&nbsp;<span className="font-medium text-default-600">{q}</span>&nbsp;»</>}
            </p>
          )}
          <ElusTable deputies={deputies} page={page} totalPages={totalPages} />
        </div>
      </PageContent>
    </EmbedShell>
  )
}
