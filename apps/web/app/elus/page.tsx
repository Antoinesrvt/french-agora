import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; id?: string }>
}

export default async function ElusPage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell title="Transparence des élus" source="HATVP + data.assemblee-nationale.fr" naked={isEmbed}>
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Transparence des élus</h1>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">🔍</div>
            <p className="font-medium">Patrimoine + Votes + Intérêts déclarés</p>
            <p className="text-sm">Croisement HATVP × votes AN — conflits d'intérêts potentiels</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
