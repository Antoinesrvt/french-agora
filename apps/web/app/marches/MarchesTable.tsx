'use client'

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, Chip } from '@/components/heroui'

interface Contract {
  id: string
  description: string | null
  buyerName: string
  supplierName: string | null
  amount: string | number | null
}

function formatAmount(n: number | null | undefined): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M€`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k€`
  return `${n.toLocaleString('fr-FR')} €`
}

export function MarchesTable({ contracts }: { contracts: Contract[] }) {
  return (
    <Table
      aria-label="Marchés publics récents"
      removeWrapper
      classNames={{ th: 'bg-default-50 text-default-500 text-xs', td: 'py-2' }}
    >
      <TableHeader>
        <TableColumn>Objet</TableColumn>
        <TableColumn>Acheteur</TableColumn>
        <TableColumn>Titulaire</TableColumn>
        <TableColumn>Montant</TableColumn>
        <TableColumn>Voir</TableColumn>
      </TableHeader>
      <TableBody emptyContent="Aucun marché trouvé">
        {contracts.map((c) => (
          <TableRow key={c.id}>
            <TableCell>
              <span className="line-clamp-2 max-w-[180px] text-xs" title={c.description ?? undefined}>{c.description ?? '—'}</span>
            </TableCell>
            <TableCell>
              <span className="line-clamp-1 max-w-[120px] text-xs text-default-500">{c.buyerName ?? '—'}</span>
            </TableCell>
            <TableCell>
              <span className="line-clamp-1 max-w-[120px] text-xs">{c.supplierName ?? '—'}</span>
            </TableCell>
            <TableCell>
              <span className="text-xs font-medium">{formatAmount(Number(c.amount))}</span>
            </TableCell>
            <TableCell>
              <Chip
                as="a"
                href={`/marches/${encodeURIComponent(c.id)}`}
                size="sm"
                variant="flat"
                color="primary"
                className="cursor-pointer text-xs"
              >
                →
              </Chip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
