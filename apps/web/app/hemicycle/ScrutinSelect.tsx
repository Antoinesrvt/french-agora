'use client'

import { useRouter } from 'next/navigation'
import { Select, SelectItem } from '@/components/heroui'

interface Scrutin {
  id: string
  date: string
  title: string
}

export function ScrutinSelect({ scrutins, selectedId }: { scrutins: Scrutin[]; selectedId: string | undefined }) {
  const router = useRouter()

  return (
    <Select
      label="Scrutin"
      size="sm"
      selectedKeys={selectedId ? [selectedId] : []}
      aria-label="Sélectionner un scrutin"
      onChange={(e) => {
        if (e.target.value) router.push(`/hemicycle?scrutin_id=${e.target.value}`)
      }}
    >
      {scrutins.map((s) => (
        <SelectItem key={s.id}>
          {new Date(s.date).toLocaleDateString('fr-FR')} — {s.title.slice(0, 80)}
        </SelectItem>
      ))}
    </Select>
  )
}
