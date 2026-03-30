import { db, infrastructureProjects } from '@agora/db'
import { eq, desc, sql, and, count, ne } from 'drizzle-orm'

function formatBudget(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M€`
  return `${n.toLocaleString('fr-FR')} €`
}

export async function getInfrastructureProjects(
  options: {
    type?: string
    status?: string
    region?: string
    limit?: number
  } = {},
) {
  return db
    .select()
    .from(infrastructureProjects)
    .where(
      and(
        options.type ? eq(infrastructureProjects.type, options.type) : undefined,
        options.status ? eq(infrastructureProjects.status, options.status) : undefined,
        options.region ? eq(infrastructureProjects.region, options.region) : undefined,
      ),
    )
    .orderBy(desc(infrastructureProjects.budgetAllocated))
    .limit(options.limit ?? 500)
}

export async function getInfrastructureById(id: string) {
  const rows = await db
    .select()
    .from(infrastructureProjects)
    .where(eq(infrastructureProjects.id, id))
    .limit(1)
  return rows[0] ?? null
}

export async function getInfrastructureByType() {
  return db
    .select({
      type: infrastructureProjects.type,
      projectCount: count(),
      totalBudget: sql<number>`COALESCE(SUM(budget_allocated), 0)`,
    })
    .from(infrastructureProjects)
    .groupBy(infrastructureProjects.type)
    .orderBy(desc(sql<number>`COALESCE(SUM(budget_allocated), 0)`))
}

export async function getInfrastructureByRegion() {
  const rows = await db
    .select({
      region: infrastructureProjects.region,
      projectCount: count(),
      totalBudget: sql<number>`COALESCE(SUM(budget_allocated), 0)`,
    })
    .from(infrastructureProjects)
    .groupBy(infrastructureProjects.region)
    .orderBy(desc(sql<number>`COALESCE(SUM(budget_allocated), 0)`))

  return rows
    .filter((r) => r.region != null)
    .map((r) => ({
      region: r.region as string,
      projectCount: r.projectCount,
      totalBudget: Number(r.totalBudget),
    }))
}

export async function getInfrastructureByRegionAndType(region: string) {
  return db
    .select()
    .from(infrastructureProjects)
    .where(eq(infrastructureProjects.region, region))
    .orderBy(desc(infrastructureProjects.budgetAllocated))
    .limit(20)
}

export async function getInfrastructureRegionStats(region: string) {
  const rows = await db
    .select({
      projectCount: count(),
      totalBudget: sql<number>`COALESCE(SUM(budget_allocated), 0)`,
    })
    .from(infrastructureProjects)
    .where(eq(infrastructureProjects.region, region))

  const row = rows[0]
  return {
    projectCount: row?.projectCount ?? 0,
    totalBudget: Number(row?.totalBudget ?? 0),
    totalBudgetFormatted: formatBudget(Number(row?.totalBudget ?? 0)),
  }
}

export async function getInfrastructureRelated(id: string, region: string, type: string) {
  return db
    .select()
    .from(infrastructureProjects)
    .where(
      and(
        ne(infrastructureProjects.id, id),
        eq(infrastructureProjects.region, region),
      ),
    )
    .orderBy(
      desc(
        sql<number>`CASE WHEN ${infrastructureProjects.type} = ${type} THEN 1 ELSE 0 END`,
      ),
      desc(infrastructureProjects.budgetAllocated),
    )
    .limit(8)
}

export async function getInfrastructureStats() {
  const rows = await db
    .select({
      status: infrastructureProjects.status,
      projectCount: count(),
      totalBudgetRaw: sql<number>`COALESCE(SUM(budget_allocated), 0)`,
    })
    .from(infrastructureProjects)
    .groupBy(infrastructureProjects.status)

  const total = rows.reduce((a, r) => a + r.projectCount, 0)
  const inProgress = rows.find((r) => r.status === 'in_progress')?.projectCount ?? 0
  const completed = rows.find((r) => r.status === 'completed')?.projectCount ?? 0
  const totalBudgetRaw = rows.reduce((a, r) => a + Number(r.totalBudgetRaw), 0)

  return {
    total,
    inProgress,
    completed,
    totalBudget: formatBudget(totalBudgetRaw),
  }
}
