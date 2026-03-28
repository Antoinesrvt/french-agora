import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; periode?: string }>
}

export default async function PartisPage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell title="Radar des partis" source="data.assemblee-nationale.fr" naked={isEmbed}>
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Radar des partis</h1>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">🧩</div>
            <p className="font-medium">Alliances et cohérence de vote</p>
            <p className="text-sm">Chord diagram — qui vote avec qui sur les 12 derniers mois</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
