'use client'

import { Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/heroui'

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

export function LoisTable({ laws }: { laws: Law[] }) {
  return (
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
              <a href={`/lois/${law.id}`} className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary">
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
  )
}
