'use client'

import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/heroui'

interface Contract {
  id: string
  description: string | null
  supplierName: string | null
  amount: string | number | null
}

function formatAmount(n: string | number | null): string {
  const v = n != null ? Number(n) : null
  if (!v) return '—'
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

export function ContractsTable({ contracts }: { contracts: Contract[] }) {
  return (
    <Table
      aria-label="Marchés publics locaux"
      removeWrapper
      classNames={{ th: 'bg-default-50 text-default-500 text-xs', td: 'py-2' }}
    >
      <TableHeader>
        <TableColumn>Objet</TableColumn>
        <TableColumn>Titulaire</TableColumn>
        <TableColumn>Montant</TableColumn>
      </TableHeader>
      <TableBody>
        {contracts.map((c) => (
          <TableRow key={c.id}>
            <TableCell><span className="line-clamp-1 text-xs">{c.description ?? '—'}</span></TableCell>
            <TableCell><span className="text-xs">{c.supplierName ?? '—'}</span></TableCell>
            <TableCell><span className="text-xs font-medium">{formatAmount(Number(c.amount))}</span></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
