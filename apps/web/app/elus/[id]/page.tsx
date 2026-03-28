import { EmbedShell } from '@agora/ui'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ embed?: string }>
}

export default async function EluDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  return (
    <EmbedShell title="Fiche élu" source="HATVP + data.assemblee-nationale.fr" naked={isEmbed}>
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Fiche élu — {id}</h1>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <p className="font-medium">Biographie · Votes · Patrimoine · Présence</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
