import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; theme?: string; statut?: string }>
}

export default async function LoisPage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell
      title="Tracker législatif"
      source="AN + Sénat + Legifrance"
      naked={isEmbed}
    >
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Tracker législatif</h1>
        </div>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">📋</div>
            <p className="font-medium">Cycle de vie des lois</p>
            <p className="text-sm">Timeline Gantt — dépôt → commission → lecture → JO</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
