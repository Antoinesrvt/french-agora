import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { SearchInput } from '@/components/ui/SearchInput'
import { FilterSelect } from '@/components/ui/FilterSelect'
import { LoisTable } from './LoisTable'
import { getLaws, getLawCount, getLawStatusCounts } from '@/lib/queries/laws'
import { ScrollText } from 'lucide-react'

const PAGE_SIZE = 50

interface PageProps {
  searchParams: Promise<{ embed?: string; status?: string; search?: string; page?: string }>
}

const STATUS_LABEL: Record<string, string> = {
  deposited: 'Déposée', in_committee: 'En commission', first_reading: '1re lecture',
  second_reading: '2e lecture', cmp: 'CMP', promulgated: 'Promulguée',
  rejected: 'Rejetée', withdrawn: 'Retirée', in_progress: 'En cours',
}

export default async function LoisPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10) || 1)
  const offset = (page - 1) * PAGE_SIZE

  const [laws, totalCount, statusCounts] = await Promise.all([
    getLaws({ status: params.status, search: params.search, limit: PAGE_SIZE, offset }),
    getLawCount({ status: params.status, search: params.search }),
    getLawStatusCounts(),
  ])
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)
  const totalPromulgated = Number(statusCounts.find((s) => s.status === 'promulgated')?.count ?? 0)
  const totalRejected = Number(statusCounts.find((s) => s.status === 'rejected')?.count ?? 0)
  const totalInProgress = statusCounts
    .filter((s) => ['in_progress', 'in_committee', 'first_reading', 'second_reading', 'cmp'].includes(s.status))
    .reduce((a, s) => a + Number(s.count), 0)
  const totalAll = statusCounts.reduce((a, s) => a + Number(s.count), 0)

  if (totalAll === 0 && !params.search && !params.status) {
    return (
      <EmbedShell title="Tracker législatif" source="AN + Sénat + Legifrance">
        <PageHeader title="Tracker législatif" description="Cycle de vie de chaque projet de loi" source="AN + Sénat + Legifrance" />
        <PageContent>
          <EmptyState icon={<ScrollText size={22} />} title="Aucune loi enregistrée" description="Lancez le worker sync-laws pour importer les dossiers législatifs." />
        </PageContent>
      </EmbedShell>
    )
  }

  return (
    <EmbedShell title="Tracker législatif" source="AN + Sénat + Legifrance">
      <PageHeader title="Tracker législatif" description="Cycle de vie de chaque projet de loi" source="AN + Sénat + Legifrance" />
      <PageContent className="flex flex-col gap-6">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total" value={totalAll} />
          <StatCard label="Promulguées" value={totalPromulgated} color="success" />
          <StatCard label="Rejetées" value={totalRejected} color="danger" />
          <StatCard label="En cours" value={totalInProgress} color="primary" />
        </div>

        {/* Search + status filter */}
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput param="search" placeholder="Rechercher un projet de loi…" className="w-64" />
          <FilterSelect
            param="status"
            allLabel="Tous les statuts"
            currentValue={params.status}
            options={statusCounts.map((s) => ({
              value: s.status,
              label: `${STATUS_LABEL[s.status] ?? s.status} (${Number(s.count).toLocaleString('fr-FR')})`,
            }))}
            className="w-52"
          />
        </div>

        {/* Result count + table */}
        <div className="flex flex-col gap-2">
          {(params.search || params.status) && (
            <p className="text-xs text-default-400">
              {laws.length.toLocaleString('fr-FR')} résultat{laws.length !== 1 ? 's' : ''}
              {params.search && <> pour «&nbsp;<span className="font-medium text-default-600">{params.search}</span>&nbsp;»</>}
              {params.status && <> · filtre : <span className="font-medium text-default-600">{STATUS_LABEL[params.status] ?? params.status}</span></>}
            </p>
          )}
          <LoisTable laws={laws} page={page} totalPages={totalPages} />
        </div>
      </PageContent>
    </EmbedShell>
  )
}
