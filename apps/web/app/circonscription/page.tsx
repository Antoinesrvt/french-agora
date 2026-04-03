import { EmbedShell } from '@agora/ui'
import { Card, CardBody, Chip } from '@/components/heroui'
import { MapPin } from 'lucide-react'
import { getGroupStats } from '@/lib/queries/deputies'
import { HomepageDeputySearch } from '@/components/HomepageDeputySearch'

interface PageProps {
  searchParams: Promise<{ embed?: string; search?: string }>
}

export default async function CirconscriptionIndexPage({ searchParams }: PageProps) {
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  const groups = await getGroupStats().catch(() => [])

  return (
    <EmbedShell naked={isEmbed}>
      <div className="mx-auto w-full max-w-screen-xl px-6 py-16">
        {/* Header */}
        <div className="mb-12 flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-warning/10 text-warning">
            <MapPin size={26} />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Ma Circonscription</h1>
            <p className="mx-auto max-w-md text-base text-default-500">
              Trouvez votre député, consultez ses votes, les projets d&apos;infrastructure locaux et les marchés publics de votre circonscription.
            </p>
          </div>
        </div>

        {/* Search section */}
        <Card shadow="none" className="mb-10 border border-divider">
          <CardBody className="flex flex-col items-center gap-4 px-8 py-10">
            <p className="text-sm font-medium text-default-600">Entrez le nom de votre député pour commencer</p>
            <HomepageDeputySearch />
            <p className="text-xs text-default-400">
              Vous pouvez aussi rechercher par commune ou département
            </p>
          </CardBody>
        </Card>

        {/* Parliamentary groups */}
        {groups.length > 0 && (
          <div className="flex flex-col gap-4">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">
              Parcourir par groupe parlementaire
            </p>
            <div className="flex flex-wrap gap-2">
              {groups.map((group) => (
                <Chip
                  key={group.id}
                  as="a"
                  href={`/elus?groupe=${encodeURIComponent(group.slug ?? group.id)}`}
                  variant="bordered"
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  style={{
                    borderColor: group.color ? `${group.color}66` : undefined,
                    color: group.color ?? undefined,
                  }}
                  endContent={
                    group.deputyCount > 0 ? (
                      <span className="ml-1 text-xs opacity-60">{group.deputyCount}</span>
                    ) : undefined
                  }
                >
                  {group.shortName ?? group.name}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </EmbedShell>
  )
}
