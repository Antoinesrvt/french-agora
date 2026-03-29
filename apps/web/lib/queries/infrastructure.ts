import { db, infrastructureProjects } from '@agora/db'
import { eq, desc, sql, and, count } from 'drizzle-orm'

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
