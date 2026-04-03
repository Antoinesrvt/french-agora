import { NextRequest, NextResponse } from 'next/server'
import { getDeputies } from '@/lib/queries/deputies'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json([])

  const results = await getDeputies({ search: q, limit: 6 })

  return NextResponse.json(
    results.map((d) => ({
      id: d.id,
      slug: d.slug,
      name: `${d.firstName} ${d.lastName}`,
      group: d.groupShortName ?? d.groupName ?? null,
      groupColor: d.groupColor ?? null,
      constituency: d.constituencyLabel ?? d.constituencyCode ?? null,
    })),
  )
}
