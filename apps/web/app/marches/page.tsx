import { Card, CardBody } from '@/components/heroui'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { MarchesTable } from './MarchesTable'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { ProcurementBar } from '@/components/charts/ProcurementBar'
import { BuyersBar } from '@/components/charts/BuyersBar'
import { ProcurementTimeline } from '@/components/charts/ProcurementTimeline'
import { ContractTypeDonut } from '@/components/charts/ContractTypeDonut'
import {
  getProcurementContracts,
  getTopSuppliers,
  getProcurementByRegion,
  getContractsByMonth,
  getContractTypeBreakdown,
  getTopBuyers,
} from '@/lib/queries/procurement'

interface PageProps {
  searchParams: Promise<{ embed?: string; region?: string; acheteur?: string }>
}

const REGIONS: Record<string, string> = {
  '11': 'Île-de-France',
  '24': 'Centre-Val de Loire',
  '27': 'Bourgogne-Franche-Comté',
  '28': 'Normandie',
  '32': 'Hauts-de-France',
  '44': 'Grand Est',
  '52': 'Pays de la Loire',
  '53': 'Bretagne',
  '75': 'Nouvelle-Aquitaine',
  '76': 'Occitanie',
  '84': 'Auvergne-Rhône-Alpes',
  '93': "Provence-Alpes-Côte d'Azur",
}

function formatAmount(n: number | null | undefined): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M€`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k€`
  return `${n.toLocaleString('fr-FR')} €`
}

export default async function MarchesPage({ searchParams }: PageProps) {
  const { embed, region, acheteur } = await searchParams
  const isEmbed = embed === 'true'

  const [contracts, topSuppliers, byRegion, byMonth, byType, topBuyers] = await Promise.all([
    getProcurementContracts({ region: region ?? undefined, buyerName: acheteur ?? undefined, limit: 50 }),
    getTopSuppliers({ region: region ?? undefined, limit: 20 }),
    getProcurementByRegion(),
    getContractsByMonth({ region: region ?? undefined }),
    getContractTypeBreakdown({ region: region ?? undefined }),
    getTopBuyers({ region: region ?? undefined, limit: 20 }),
  ])

  const totalAmount = contracts.reduce((acc, c) => acc + Number(c.amount ?? 0), 0)
  const avgAmount = contracts.length > 0 ? totalAmount / contracts.length : 0

  return (
    <EmbedShell naked={isEmbed} title="Marchés publics" source="DECP — data.gouv.fr">
      <PageHeader
        title="Marchés publics"
        description="Contrats publics > 25 000 € — données DECP (Direction des affaires juridiques)"
        source="DECP — data.gouv.fr"
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Contrats affichés" value={String(contracts.length)} />
          <StatCard label="Montant total" value={formatAmount(totalAmount)} />
          <StatCard label="Montant moyen" value={formatAmount(avgAmount)} />
          <StatCard label="Régions couvertes" value={String(byRegion.length)} />
        </div>

        {/* Region filter */}
        <FilterSelect
          param="region"
          allLabel="Toutes les régions"
          currentValue={region}
          options={Object.entries(REGIONS).map(([code, label]) => ({ value: code, label }))}
          className="w-56"
        />

        {/* Timeline — full width */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-4 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">
              Marchés attribués par mois (24 derniers mois)
            </p>
            <div className="h-[280px] w-full">
              <ProcurementTimeline data={byMonth.map((d) => ({ month: d.month, count: Number(d.count), totalAmount: Number(d.totalAmount) }))} />
            </div>
          </CardBody>
        </Card>

        {/* 3-column row: type donut | top suppliers | top buyers */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Contract type donut */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Répartition par type de marché
              </p>
              <div className="h-[360px] w-full">
                <ContractTypeDonut data={byType.map((d) => ({ type: d.type, count: Number(d.count), totalAmount: Number(d.totalAmount) }))} />
              </div>
            </CardBody>
          </Card>

          {/* Top suppliers bar */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Top 20 fournisseurs par montant
              </p>
              <div className="h-[480px] w-full">
                {topSuppliers.length > 0 ? (
                  <ProcurementBar data={topSuppliers} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">
                    Aucune donnée disponible
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Top buyers bar */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Top 20 acheteurs par montant
              </p>
              <div className="h-[480px] w-full">
                {topBuyers.length > 0 ? (
                  <BuyersBar data={topBuyers} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">
                    Aucune donnée disponible
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Contracts table */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-3 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">Derniers contrats</p>
            <MarchesTable contracts={contracts.slice(0, 50)} />
          </CardBody>
        </Card>
      </PageContent>
    </EmbedShell>
  )
}
