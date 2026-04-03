'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Users, ScrollText, X } from 'lucide-react'
import type { SearchResult } from '@/app/api/search/route'

export function GlobalSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Cmd+K / Ctrl+K to open
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setQuery('')
      setResults([])
      setActiveIndex(-1)
    }
  }, [open])

  const fetchResults = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return }
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data: SearchResult[] = await res.json()
      setResults(data)
      setActiveIndex(-1)
    } catch { setResults([]) }
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value
    setQuery(next)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => fetchResults(next), 250)
  }

  function navigate(href: string) {
    router.push(href)
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, -1)) }
    else if (e.key === 'Enter') {
      const target = results[activeIndex] ?? (results.length === 1 ? results[0] : null)
      if (target) navigate(target.href)
      else if (query.trim()) { router.push(`/elus?q=${encodeURIComponent(query.trim())}`); setOpen(false) }
    }
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Recherche globale (⌘K)"
        className="flex h-8 items-center gap-1.5 rounded-lg border border-default-200 bg-default-50 px-2.5 text-xs text-default-400 transition-colors hover:border-primary hover:text-foreground"
      >
        <Search size={12} />
        <span className="hidden sm:inline">Rechercher…</span>
        <kbd className="hidden rounded bg-default-100 px-1 py-0.5 text-[10px] font-mono sm:inline">⌘K</kbd>
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center pt-[10vh]"
          onClick={() => setOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

          {/* Panel */}
          <div
            className="relative w-full max-w-lg rounded-2xl border border-divider bg-content1 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 border-b border-divider px-4 py-3">
              <Search size={16} className="shrink-0 text-default-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Rechercher un député, une loi…"
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-default-400"
              />
              {query && (
                <button onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus() }}>
                  <X size={14} className="text-default-400 hover:text-foreground" />
                </button>
              )}
              <kbd className="rounded bg-default-100 px-1.5 py-0.5 text-[11px] font-mono text-default-400">ESC</kbd>
            </div>

            {/* Results */}
            {results.length > 0 && (
              <ul className="max-h-80 overflow-y-auto py-1">
                {results.map((r, i) => (
                  <li key={r.id}>
                    <button
                      onClick={() => navigate(r.href)}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        i === activeIndex ? 'bg-default-100' : 'hover:bg-default-50'
                      }`}
                    >
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        r.type === 'deputy' ? 'bg-primary/10 text-primary' : 'bg-default-100 text-default-500'
                      }`}>
                        {r.type === 'deputy'
                          ? <Users size={13} />
                          : <ScrollText size={13} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{r.title}</p>
                        {r.subtitle && (
                          <p className="truncate text-xs text-default-400">{r.subtitle}</p>
                        )}
                      </div>
                      {r.type === 'deputy' && r.color && (
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Empty state */}
            {query.length >= 2 && results.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-default-400">
                Aucun résultat pour «&nbsp;<span className="font-medium text-foreground">{query}</span>&nbsp;»
              </div>
            )}

            {/* Footer hint */}
            {results.length === 0 && query.length < 2 && (
              <div className="px-4 py-3 text-xs text-default-400">
                Tapez au moins 2 caractères pour rechercher un député ou une loi
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
