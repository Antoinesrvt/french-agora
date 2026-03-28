import { EmbedShell } from '@agora/ui'

interface PageProps {
  params: Promise<{ code: string }>
  searchParams: Promise<{ embed?: string }>
}

export default async function CirconscriptionPage({ params, searchParams }: PageProps) {
  const { code } = await params
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  return (
    <EmbedShell
      title={`Circonscription ${code}`}
      source="INSEE + geo.api.gouv.fr + AN"
      naked={isEmbed}
    >
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Ma circonscription — {code}</h1>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-divider bg-surface p-6 text-center text-default-400">
            <div className="mb-2 text-2xl">👤</div>
            <p className="text-sm font-medium">Mon député</p>
          </div>
          <div className="rounded-xl border border-divider bg-surface p-6 text-center text-default-400">
            <div className="mb-2 text-2xl">📈</div>
            <p className="text-sm font-medium">Indicateurs INSEE</p>
          </div>
          <div className="rounded-xl border border-divider bg-surface p-6 text-center text-default-400">
            <div className="mb-2 text-2xl">🏗️</div>
            <p className="text-sm font-medium">Projets locaux</p>
          </div>
          <div className="rounded-xl border border-divider bg-surface p-6 text-center text-default-400">
            <div className="mb-2 text-2xl">📄</div>
            <p className="text-sm font-medium">Marchés publics</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
