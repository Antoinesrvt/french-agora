import { Chip, Card, CardBody } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { BudgetTreemapClient } from '@/components/charts/BudgetTreemapClient'
import { BudgetProgramBar } from '@/components/charts/BudgetProgramBar'
import { BudgetSankey } from '@/components/charts/BudgetSankey'
import {
  getBudgetByMinistry,
  getAvailableBudgetYears,
  getBudgetByMinistryAndProgram,
  getBudgetSankeyData,
} from '@/lib/queries/budget'

interface PageProps {
  searchParams: Promise<{ embed?: string; annee?: string; ministry?: string }>
}

function sumBudget(data: Awaited<ReturnType<typeof getBudgetByMinistry>>) {
  return data.reduce((acc, d) => acc + Number(d.allocatedCp ?? 0), 0)
}

function formatMd(v: number): string {
  if (v >= 1_000_000_000_000) return `${(v / 1_000_000_000_000).toFixed(1)} B€`
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(0)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(0)} M€`
  return `${v.toLocaleString('fr-FR')} €`
}

export default async function BudgetPage({ searchParams }: PageProps) {
  const { embed, annee, ministry } = await searchParams
  const isEmbed = embed === 'true'

  const availableYears = await getAvailableBudgetYears()
  const currentYear = annee ?? String(availableYears[0] ?? new Date().getFullYear())

  const data = await getBudgetByMinistry(Number(currentYear))

  const totalAllocated = sumBudget(data)
  const totalExecuted = data.reduce((acc, d) => acc + Number(d.executedCp ?? 0), 0)
  const executionRate = totalAllocated > 0 ? (totalExecuted / totalAllocated) * 100 : 0
  const ministryCount = data.length

  // Drill-down: program breakdown for selected ministry
  const programData = ministry
    ? await getBudgetByMinistryAndProgram(Number(currentYear), ministry)
    : []

  // Sankey data
  const sankeyData = await getBudgetSankeyData(Number(currentYear))

  return (
    <EmbedShell naked={isEmbed} title={`Budget de l'État ${currentYear}`} source="data.gouv.fr / DGFIP">
      <PageHeader
        title={`Budget de l'État — ${currentYear}`}
        description="Crédits de paiement par ministère — prévu vs exécuté"
        source="data.gouv.fr / DGFIP"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Anchor navigation */}
        <div className="flex flex-wrap gap-2">
          <Chip as="a" href="#vue-ensemble" variant="flat" color="default" className="cursor-pointer">
            Vue d'ensemble
          </Chip>
          <Chip as="a" href="#ministeres" variant="flat" color="default" className="cursor-pointer">
            Ministères
          </Chip>
          <Chip as="a" href="#flux-budgetaires" variant="flat" color="default" className="cursor-pointer">
            Flux budgétaires
          </Chip>
        </div>

        {/* Section: Vue d'ensemble */}
        <div id="vue-ensemble" style={{ borderLeft: '3px solid var(--france-blue)', paddingLeft: '12px' }}>
          <h2 className="text-sm font-semibold text-foreground">Vue d'ensemble</h2>
          <p className="mt-0.5 text-xs text-default-500">Indicateurs clés et sélection de l'année budgétaire</p>
        </div>

        {/* Year selector */}
        {availableYears.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {availableYears.map((y) => (
              <Chip
                key={y}
                as="a"
                href={`?annee=${y}`}
                variant={currentYear === String(y) ? 'solid' : 'flat'}
                color={currentYear === String(y) ? 'primary' : 'default'}
                className="cursor-pointer"
              >
                {y}
              </Chip>
            ))}
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Budget total (CP)" value={formatMd(totalAllocated)} />
          <StatCard label="Exécuté (CP)" value={formatMd(totalExecuted)} />
          <StatCard
            label="Taux d'exécution"
            value={`${executionRate.toFixed(1)} %`}
            color={executionRate >= 90 ? 'success' : executionRate >= 70 ? 'warning' : 'danger'}
          />
          <StatCard label="Ministères" value={String(ministryCount)} />
        </div>

        {/* Section: Répartition par ministère */}
        <div id="ministeres" style={{ borderLeft: '3px solid var(--france-blue)', paddingLeft: '12px' }}>
          <h2 className="text-sm font-semibold text-foreground">Répartition par ministère</h2>
          <p className="mt-0.5 text-xs text-default-500">
            Crédits de paiement prévu par ministère — cliquez pour détailler les programmes
          </p>
        </div>

        {/* Treemap — clickable */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-4 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">
              Répartition par ministère — crédits de paiement prévu
            </p>
            {ministry && (
              <div className="flex items-center gap-2">
                <Chip
                  size="sm"
                  color="primary"
                  variant="flat"
                  onClose={undefined}
                >
                  {ministry}
                </Chip>
                <a
                  href={`?annee=${currentYear}`}
                  className="text-xs text-default-400 underline hover:text-default-600"
                >
                  Effacer la sélection
                </a>
              </div>
            )}
            <div className="h-[500px] w-full">
              {data.length > 0 ? (
                <BudgetTreemapClient data={data} selectedMinistry={ministry} />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-default-400">
                  Aucune donnée budgétaire disponible pour {currentYear}
                </div>
              )}
            </div>
            <p className="text-xs text-default-400">
              Cliquez sur un ministère pour afficher la répartition par programme.
            </p>
          </CardBody>
        </Card>

        {/* Program breakdown for selected ministry */}
        {ministry && programData.length > 0 && (
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Programmes — {ministry}
              </p>
              <BudgetProgramBar
                data={programData.map((p) => ({
                  program: p.program ?? 'Programme inconnu',
                  allocatedCp: Number(p.allocatedCp ?? 0),
                }))}
              />
            </CardBody>
          </Card>
        )}

        {/* Section: Flux budgétaires */}
        <div id="flux-budgetaires" style={{ borderLeft: '3px solid var(--france-blue)', paddingLeft: '12px' }}>
          <h2 className="text-sm font-semibold text-foreground">Flux budgétaires</h2>
          <p className="mt-0.5 text-xs text-default-500">
            Comment les crédits sont répartis entre ministères, missions et programmes
          </p>
        </div>

        {/* Sankey flow diagram */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-4 p-6">
            <div className="flex flex-col gap-1">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Flux budgétaires — des allocations aux dépenses publiques
              </p>
              <p className="text-xs text-default-400">
                Estimation des flux entre ministères, domaines d'investissement et canaux de dépense
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Chip size="sm" color="warning" variant="flat">
                Carte heuristique — les flux domaine→dépense sont estimés par catégorie
              </Chip>
            </div>
            <div className="h-[500px] w-full">
              <BudgetSankey nodes={sankeyData.nodes} links={sankeyData.links} />
            </div>
          </CardBody>
        </Card>
      </PageContent>
    </EmbedShell>
  )
}
