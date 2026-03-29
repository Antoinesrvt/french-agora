'use client'

import { Avatar, Chip, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/heroui'

interface Deputy {
  id: string
  firstName: string
  lastName: string
  photoUrl: string | null
  groupName: string | null
  groupShortName: string | null
  groupColor: string | null
  constituencyCode: string | null
}

export function ElusTable({ deputies }: { deputies: Deputy[] }) {
  return (
    <Table
      aria-label="Liste des députés"
      removeWrapper
      classNames={{ th: 'bg-default-50 text-default-500 text-xs', td: 'py-3' }}
    >
      <TableHeader>
        <TableColumn>Député</TableColumn>
        <TableColumn>Groupe</TableColumn>
        <TableColumn>Circonscription</TableColumn>
        <TableColumn>Fiche</TableColumn>
      </TableHeader>
      <TableBody emptyContent="Aucun député trouvé">
        {deputies.map((d) => (
          <TableRow key={d.id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <Avatar src={d.photoUrl ?? undefined} name={`${d.firstName[0]}${d.lastName[0]}`} size="sm" />
                <p className="text-sm font-medium text-foreground">{d.firstName} {d.lastName}</p>
              </div>
            </TableCell>
            <TableCell>
              {d.groupName ? (
                <Chip
                  size="sm"
                  variant="flat"
                  style={{
                    backgroundColor: d.groupColor ? `${d.groupColor}22` : undefined,
                    color: d.groupColor ?? undefined,
                  }}
                >
                  {d.groupShortName ?? d.groupName}
                </Chip>
              ) : (
                <span className="text-xs text-default-400">—</span>
              )}
            </TableCell>
            <TableCell>
              <span className="text-xs text-default-500">{d.constituencyCode ?? '—'}</span>
            </TableCell>
            <TableCell>
              <Chip as="a" href={`/elus/${d.id}`} size="sm" variant="flat" color="primary" className="cursor-pointer">
                Voir
              </Chip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
