import { db, laws, lawStages } from '@agora/db'
import { eq, desc, ilike, sql, and } from 'drizzle-orm'

export type LawSummary = Awaited<ReturnType<typeof getLaws>>[number]
export type LawDetail = Awaited<ReturnType<typeof getLawById>>

export async function getLaws(options: {
  status?: string
  theme?: string
  limit?: number
  offset?: number
  search?: string
} = {}) {
  return db
    .select()
    .from(laws)
    .where(
      and(
        options.status ? eq(laws.status, options.status) : undefined,
        options.search ? ilike(laws.title, `%${options.search}%`) : undefined,
      ),
    )
    .orderBy(desc(laws.depositedAt))
    .limit(options.limit ?? 50)
    .offset(options.offset ?? 0)
}

export async function getLawById(id: string) {
  const [law] = await db.select().from(laws).where(eq(laws.id, id)).limit(1)
  if (!law) return null

  const stages = await db
    .select()
    .from(lawStages)
    .where(eq(lawStages.lawId, id))
    .orderBy(lawStages.date)

  return { ...law, stages }
}

export async function getLawCount(options: { status?: string; search?: string } = {}): Promise<number> {
  const result = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(laws)
    .where(
      and(
        options.status ? eq(laws.status, options.status) : undefined,
        options.search ? ilike(laws.title, `%${options.search}%`) : undefined,
      ),
    )
  return Number(result[0]?.count ?? 0)
}

export async function getLawStatusCounts() {
  return db
    .select({
      status: laws.status,
      count: sql<number>`COUNT(*)`,
    })
    .from(laws)
    .groupBy(laws.status)
    .orderBy(desc(sql<number>`COUNT(*)`))
}

/** Average days per stage, grouped by stage name — for funnel analysis */
export async function getAverageStageDuration() {
  return db.execute(sql`
    SELECT
      stage,
      chamber,
      ROUND(AVG(duration_days)) AS avg_days,
      COUNT(*) AS sample_size
    FROM law_stages
    WHERE duration_days IS NOT NULL
    GROUP BY stage, chamber
    ORDER BY avg_days DESC
  `)
}
