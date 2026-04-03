'use client'

import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Search } from 'lucide-react'
import { Input, Button } from '@/components/heroui'

interface Suggestion {
  id: string
  slug: string | null
  name: string
  group: string | null
  groupColor: string | null
  constituency: string | null
}

export function HomepageDeputySearch() {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) { setSuggestions([]); setOpen(false); return }
    try {
      const res = await fetch(`/api/deputies/search?q=${encodeURIComponent(q)}`)
      const data: Suggestion[] = await res.json()
      setSuggestions(data)
      setOpen(data.length > 0)
    } catch {
      setSuggestions([])
    }
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value
    setValue(next)
    setActiveIndex(-1)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchSuggestions(next), 250)
  }

  function navigate(term: string) {
    setOpen(false)
    setSuggestions([])
    router.push(`/elus?q=${encodeURIComponent(term)}`)
  }

  function selectSuggestion(s: Suggestion) {
    setValue(s.name)
    navigate(s.name)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        selectSuggestion(suggestions[activeIndex])
      } else if (value.trim()) {
        navigate(value.trim())
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex gap-2">
        <Input
          size="lg"
          variant="bordered"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Nom du député ou commune…"
          aria-label="Trouvez votre député"
          aria-autocomplete="list"
          aria-expanded={open}
          classNames={{
            inputWrapper: 'border-default-200 bg-background data-[focus=true]:border-primary',
          }}
          startContent={<Search size={16} className="shrink-0 text-default-400" />}
          endContent={
            <Button
              size="sm"
              color="primary"
              variant="flat"
              onPress={() => value.trim() && navigate(value.trim())}
              className="h-8 shrink-0 px-3 text-xs font-medium"
            >
              Rechercher
            </Button>
          }
        />
      </div>

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-divider bg-content1 shadow-lg"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={() => selectSuggestion(s)}
              onMouseEnter={() => setActiveIndex(i)}
              className={`flex cursor-pointer items-center gap-3 px-4 py-3 text-sm transition-colors ${
                i === activeIndex ? 'bg-default-100' : 'hover:bg-default-50'
              }`}
            >
              {/* Group color dot */}
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: s.groupColor ?? '#ccc' }}
              />
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium text-foreground">{s.name}</span>
                <span className="truncate text-xs text-default-400">
                  {[s.group, s.constituency].filter(Boolean).join(' · ')}
                </span>
              </div>
            </li>
          ))}
          <li
            onMouseDown={() => navigate(value.trim())}
            className="cursor-pointer border-t border-divider px-4 py-2.5 text-xs text-default-500 hover:bg-default-50"
          >
            Voir tous les résultats pour «&nbsp;<span className="font-medium text-foreground">{value}</span>&nbsp;»
          </li>
        </ul>
      )}
    </div>
  )
}
