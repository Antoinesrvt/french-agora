import { Chip, Card, CardBody } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { BudgetTreemap } from '@/components/charts/BudgetTreemap'
import { getBudgetByMinistry, getAvailableBudgetYears } from '@/lib/queries/budget'

interface PageProps {
  searchParams: Promise<{ embed?: string; annee?: string }>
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
  const { annee } = await searchParams
  

  const availableYears = await getAvailableBudgetYears()
  const currentYear = annee ?? String(availableYears[0] ?? new Date().getFullYear())

  const data = await getBudgetByMinistry(Number(currentYear))

  const totalAllocated = sumBudget(data)
  const totalExecuted = data.reduce((acc, d) => acc + Number(d.executedCp ?? 0), 0)
  const executionRate = totalAllocated > 0 ? (totalExecuted / totalAllocated) * 100 : 0
  const ministryCount = data.length

  return (
    <EmbedShell title={`Budget de l'État ${currentYear}`} source="data.gouv.fr / DGFIP">
      <PageHeader
        title={`Budget de l'État — ${currentYear}`}
        description="Crédits de paiement par ministère — prévu vs exécuté"
        source="data.gouv.fr / DGFIP"
      />

      <PageContent className="flex flex-col gap-6">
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

        {/* Treemap */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-4 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">
              Répartition par ministère — crédits de paiement prévu
            </p>
            <div className="h-[500px] w-full">
              {data.length > 0 ? (
                <BudgetTreemap data={data} />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-default-400">
                  Aucune donnée budgétaire disponible pour {currentYear}
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </PageContent>
    </EmbedShell>
  )
}
