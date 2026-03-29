import { Chip } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { ElusTable } from './ElusTable'
import { getDeputies, getGroupStats } from '@/lib/queries/deputies'

interface PageProps {
  searchParams: Promise<{ embed?: string; groupe?: string; q?: string }>
}

export default async function ElusPage({ searchParams }: PageProps) {
  const { groupe, q } = await searchParams
  

  const [deputies, groups] = await Promise.all([
    getDeputies({ groupSlug: groupe ?? undefined, search: q ?? undefined }),
    getGroupStats(),
  ])

  const activeGroups = groups.filter((g) => g.isActive && g.deputyCount > 0)

  return (
    <EmbedShell title="Transparence des élus" source="HATVP + data.assemblee-nationale.fr">
      <PageHeader
        title="Transparence des élus"
        description="Patrimoine, votes, intérêts déclarés — croisement HATVP × AN"
        source="HATVP + data.assemblee-nationale.fr"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Députés actifs" value={String(deputies.length)} />
          <StatCard label="Groupes parlementaires" value={String(activeGroups.length)} />
        </div>

        {/* Group filter */}
        <div className="flex flex-wrap gap-2">
          <Chip
            as="a"
            href="?"
            variant={!groupe ? 'solid' : 'flat'}
            color={!groupe ? 'primary' : 'default'}
            className="cursor-pointer"
          >
            Tous les groupes
          </Chip>
          {activeGroups.map((g) => (
            <Chip
              key={g.slug}
              as="a"
              href={`?groupe=${g.slug}`}
              variant={groupe === g.slug ? 'solid' : 'flat'}
              color={groupe === g.slug ? 'primary' : 'default'}
              className="cursor-pointer"
              style={groupe === g.slug ? {} : { borderColor: g.color ?? undefined }}
            >
              {g.shortName ?? g.name}
              <span className="ml-1 text-default-400">({g.deputyCount})</span>
            </Chip>
          ))}
        </div>

        {/* Deputies table */}
        <ElusTable deputies={deputies} />
      </PageContent>
    </EmbedShell>
  )
}
