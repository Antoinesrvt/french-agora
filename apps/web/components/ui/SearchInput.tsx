'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/heroui'

interface SearchInputProps {
  /** The URL query param to bind to (e.g. "q", "search") */
  param?: string
  placeholder?: string
  className?: string
}

export function SearchInput({ param = 'q', placeholder = 'Rechercher…', className }: SearchInputProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(searchParams.get(param) ?? '')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync if URL changes externally (e.g. browser back)
  useEffect(() => {
    setValue(searchParams.get(param) ?? '')
  }, [searchParams, param])

  function push(next: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (next) {
      params.set(param, next)
    } else {
      params.delete(param)
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value
    setValue(next)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => push(next), 250)
  }

  function clear() {
    setValue('')
    push('')
  }

  return (
    <Input
      size="sm"
      variant="bordered"
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      classNames={{
        inputWrapper: 'h-9 min-h-9 border-default-200 bg-default-50 data-[focus=true]:border-primary',
      }}
      startContent={<Search size={14} className="text-default-400 shrink-0" />}
      endContent={
        value ? (
          <button onClick={clear} aria-label="Effacer" className="text-default-400 hover:text-default-600 transition-colors">
            <X size={13} />
          </button>
        ) : null
      }
    />
  )
}
