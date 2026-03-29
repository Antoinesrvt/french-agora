import { db, deputies, scrutins, laws, procurementContracts, budgetLines, infrastructureProjects } from '@agora/db'
import { eq, sql } from 'drizzle-orm'

export async function getHomeStats() {
  const [d, s, l, c, b, i] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(deputies).where(eq(deputies.isActive, true)),
    db.select({ n: sql<number>`count(*)::int` }).from(scrutins),
    db.select({ n: sql<number>`count(*)::int` }).from(laws),
    db.select({ n: sql<number>`count(*)::int` }).from(procurementContracts),
    db.select({ n: sql<number>`count(*)::int` }).from(budgetLines),
    db.select({ n: sql<number>`count(*)::int` }).from(infrastructureProjects),
  ])
  return {
    deputies: d[0]?.n ?? 0,
    scrutins: s[0]?.n ?? 0,
    laws: l[0]?.n ?? 0,
    contracts: c[0]?.n ?? 0,
    budgetLines: b[0]?.n ?? 0,
    infraProjects: i[0]?.n ?? 0,
  }
}
