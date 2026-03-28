import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; region?: string; acheteur?: string }>
}

export default async function MarchesPage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell title="Marchés publics" source="DECP — data.gouv.fr" naked={isEmbed}>
      <div className="flex flex-1 flex-col gap-6 p-6">
        <h1 className="text-2xl font-bold text-foreground">Marchés publics</h1>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">📊</div>
            <p className="font-medium">Contrats publics &gt; 25 000 €</p>
            <p className="text-sm">Par acheteur, montant, titulaire, région — données DECP</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
