import { Chip } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { LoisTable } from './LoisTable'
import { getLaws, getLawStatusCounts } from '@/lib/queries/laws'
import { ScrollText } from 'lucide-react'

interface PageProps {
  searchParams: Promise<{ embed?: string; status?: string; search?: string }>
}

const STATUS_LABEL: Record<string, string> = {
  deposited: 'Déposée', in_committee: 'En commission', first_reading: '1re lecture',
  second_reading: '2e lecture', cmp: 'CMP', promulgated: 'Promulguée',
  rejected: 'Rejetée', withdrawn: 'Retirée', in_progress: 'En cours',
}
const STATUS_COLOR: Record<string, 'success' | 'danger' | 'warning' | 'default' | 'primary'> = {
  promulgated: 'success', rejected: 'danger', withdrawn: 'danger',
  in_progress: 'primary', in_committee: 'warning', deposited: 'default',
}
export default async function LoisPage({ searchParams }: PageProps) {
  const params = await searchParams
  
  const [laws, statusCounts] = await Promise.all([getLaws({ status: params.status, search: params.search, limit: 100 }), getLawStatusCounts()])
  const totalPromulgated = Number(statusCounts.find((s) => s.status === 'promulgated')?.count ?? 0)
  const totalRejected = Number(statusCounts.find((s) => s.status === 'rejected')?.count ?? 0)
  const totalInProgress = statusCounts.filter((s) => ['in_progress','in_committee','first_reading','second_reading','cmp'].includes(s.status)).reduce((a, s) => a + Number(s.count), 0)

  if (laws.length === 0 && !params.search && !params.status) {
    return (
      <EmbedShell title="Tracker législatif" source="AN + Sénat + Legifrance">
        <PageHeader title="Tracker législatif" description="Cycle de vie de chaque projet de loi" source="AN + Sénat + Legifrance" />
        <PageContent><EmptyState icon={<ScrollText size={22} />} title="Aucune loi enregistrée" description="Lancez le worker sync-laws pour importer les dossiers législatifs." /></PageContent>
      </EmbedShell>
    )
  }

  return (
    <EmbedShell title="Tracker législatif" source="AN + Sénat + Legifrance">
      <PageHeader title="Tracker législatif" description="Cycle de vie de chaque projet de loi" source="AN + Sénat + Legifrance" />
      <PageContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Total" value={laws.length} />
          <StatCard label="Promulguées" value={totalPromulgated} color="success" />
          <StatCard label="Rejetées" value={totalRejected} color="danger" />
          <StatCard label="En cours" value={totalInProgress} color="primary" />
        </div>
        <div className="flex flex-wrap gap-2">
          {statusCounts.map((s) => (
            <Chip key={s.status} size="sm" color={STATUS_COLOR[s.status] ?? 'default'} variant={params.status === s.status ? 'solid' : 'flat'} as="a" href={`/lois?status=${s.status}`} className="cursor-pointer">
              {STATUS_LABEL[s.status] ?? s.status} ({Number(s.count).toLocaleString('fr-FR')})
            </Chip>
          ))}
        </div>
        <LoisTable laws={laws} />
      </PageContent>
    </EmbedShell>
  )
}
