'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input, Button } from '@/components/heroui'

export function HomepageDeputySearch() {
  const router = useRouter()
  const [value, setValue] = useState('')

  function handleSearch() {
    const term = value.trim()
    if (term) {
      router.push(`/elus?search=${encodeURIComponent(term)}`)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="flex w-full max-w-md gap-2">
      <Input
        size="lg"
        variant="bordered"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Nom du député ou commune…"
        aria-label="Trouvez votre député"
        classNames={{
          inputWrapper:
            'border-default-200 bg-background data-[focus=true]:border-primary',
        }}
        startContent={<Search size={16} className="shrink-0 text-default-400" />}
        endContent={
          <Button
            size="sm"
            color="primary"
            variant="flat"
            onPress={handleSearch}
            className="h-8 shrink-0 px-3 text-xs font-medium"
          >
            Rechercher
          </Button>
        }
      />
    </div>
  )
}
