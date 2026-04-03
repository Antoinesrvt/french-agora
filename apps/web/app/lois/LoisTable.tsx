'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Chip, Pagination, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/heroui'

const STATUS_LABEL: Record<string, string> = {
  deposited: 'Déposée', in_committee: 'En commission', first_reading: '1re lecture',
  second_reading: '2e lecture', cmp: 'CMP', promulgated: 'Promulguée',
  rejected: 'Rejetée', withdrawn: 'Retirée', in_progress: 'En cours',
}
const STATUS_COLOR: Record<string, 'success' | 'danger' | 'warning' | 'default' | 'primary'> = {
  promulgated: 'success', rejected: 'danger', withdrawn: 'danger',
  in_progress: 'primary', in_committee: 'warning', deposited: 'default',
}

interface Law {
  id: string
  title: string
  status: string
  originChamber: string | null
  depositedAt: Date | string | null
}

interface LoisTableProps {
  laws: Law[]
  page: number
  totalPages: number
}

export function LoisTable({ laws, page, totalPages }: LoisTableProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function handlePageChange(newPage: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (newPage === 1) {
      params.delete('page')
    } else {
      params.set('page', String(newPage))
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <Table aria-label="Liste des projets de loi" removeWrapper>
        <TableHeader>
          <TableColumn>Titre</TableColumn>
          <TableColumn>Statut</TableColumn>
          <TableColumn>Chambre</TableColumn>
          <TableColumn>Déposée</TableColumn>
        </TableHeader>
        <TableBody emptyContent="Aucune loi trouvée.">
          {laws.map((law) => (
            <TableRow key={law.id}>
              <TableCell>
                <a href={`/lois/${law.id}`} title={law.title} className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary">
                  {law.title}
                </a>
              </TableCell>
              <TableCell>
                <Chip size="sm" color={STATUS_COLOR[law.status] ?? 'default'} variant="flat">
                  {STATUS_LABEL[law.status] ?? law.status}
                </Chip>
              </TableCell>
              <TableCell>
                {law.originChamber && <Chip size="sm" variant="flat">{law.originChamber}</Chip>}
              </TableCell>
              <TableCell className="text-sm text-default-500">
                {law.depositedAt ? new Date(law.depositedAt).toLocaleDateString('fr-FR') : '—'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            page={page}
            total={totalPages}
            onChange={handlePageChange}
            size="sm"
            showControls
            classNames={{ cursor: 'bg-primary' }}
          />
        </div>
      )}
    </div>
  )
}
