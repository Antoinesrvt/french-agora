import { NextRequest, NextResponse } from 'next/server'
import { getDeputies } from '@/lib/queries/deputies'
import { getLaws } from '@/lib/queries/laws'

export interface SearchResult {
  type: 'deputy' | 'law'
  id: string
  href: string
  title: string
  subtitle: string | null
  color?: string | null
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json([])

  const [deputies, laws] = await Promise.all([
    getDeputies({ search: q, limit: 4 }),
    getLaws({ search: q, limit: 4 }),
  ])

  const results: SearchResult[] = [
    ...deputies.map((d) => ({
      type: 'deputy' as const,
      id: d.id,
      href: `/elus/${d.id}`,
      title: `${d.firstName} ${d.lastName}`,
      subtitle: [d.groupShortName ?? d.groupName, d.constituencyLabel].filter(Boolean).join(' · '),
      color: d.groupColor ?? null,
    })),
    ...laws.map((l) => ({
      type: 'law' as const,
      id: l.id,
      href: `/lois/${l.id}`,
      title: l.title,
      subtitle: l.shortTitle ?? null,
      color: null,
    })),
  ]

  return NextResponse.json(results)
}
