import { Chip, Button } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { SearchInput } from '@/components/ui/SearchInput'
import { ElusTable } from './ElusTable'
import { getDeputies, getDeputyCount, getGroupStats } from '@/lib/queries/deputies'
import { LayoutGrid } from 'lucide-react'

const PAGE_SIZE = 50

interface PageProps {
  searchParams: Promise<{ embed?: string; groupe?: string; q?: string; page?: string }>
}

export default async function ElusPage({ searchParams }: PageProps) {
  const { embed, groupe, q, page: pageParam } = await searchParams
  const isEmbed = embed === 'true'
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const offset = (page - 1) * PAGE_SIZE

  const [deputies, totalCount, groups] = await Promise.all([
    getDeputies({ groupSlug: groupe ?? undefined, search: q ?? undefined, limit: PAGE_SIZE, offset }),
    getDeputyCount({ groupSlug: groupe ?? undefined, search: q ?? undefined }),
    getGroupStats(),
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
