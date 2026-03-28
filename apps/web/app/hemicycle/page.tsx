import { EmbedShell } from '@agora/ui'

interface PageProps {
  searchParams: Promise<{ embed?: string; scrutin_id?: string }>
}

export default async function HemicyclePage({ searchParams }: PageProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  return (
    <EmbedShell
      title="Hémicycle — Votes à l'Assemblée Nationale"
      source="data.assemblee-nationale.fr"
      naked={isEmbed}
    >
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Hémicycle</h1>
          <span className="text-sm text-default-400">
            Scrutin {params.scrutin_id ?? 'le plus récent'}
          </span>
        </div>

        {/* Hémicycle SVG placeholder — will be replaced with @nivo/chord implementation */}
        <div className="flex flex-1 items-center justify-center rounded-xl border border-divider bg-surface p-8 text-center text-default-400">
          <div>
            <div className="mb-2 text-4xl">🗳️</div>
            <p className="font-medium">Visualisation hémicycle</p>
            <p className="text-sm">Chargement des votes nominatifs...</p>
            <p className="mt-4 text-xs">
              Source :{' '}
              <a
                href="https://data.assemblee-nationale.fr"
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                data.assemblee-nationale.fr
              </a>
            </p>
          </div>
        </div>
      </div>
    </EmbedShell>
  )
}
