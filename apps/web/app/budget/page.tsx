import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; ministere?: string; annee?: string }>
}

export default async function BudgetPage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'
  const annee = params.annee ?? String(new Date().getFullYear())

  return (
    <EmbedShell title={`Budget de l'État ${annee}`} source="data.gouv.fr / DGFIP" naked={isEmbed}>
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Budget de l&apos;État</h1>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            {annee}
          </span>
        </div>
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">💰</div>
            <p className="font-medium">Treemap + Sankey budgétaire</p>
            <p className="text-sm">Par ministère, mission, programme — AE/CP, prévu vs exécuté</p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
