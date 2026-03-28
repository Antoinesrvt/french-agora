import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; type?: string; region?: string; statut?: string }>
}

export default async function InfrastructurePage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell
      title="Carte infrastructure"
      source="transport.data.gouv.fr + SNCF"
      naked={isEmbed}
    >
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Infrastructure</h1>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">🗺️</div>
            <p className="font-medium">Carte des projets d&apos;infrastructure</p>
            <p className="text-sm">MapLibre — rail, route, énergie, numérique par région</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
