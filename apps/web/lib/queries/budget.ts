import { db, budgetLines } from '@agora/db'
import { eq, sql, desc } from 'drizzle-orm'

export async function getBudgetByMinistry(year: number) {
  return db
    .select({
      ministry: budgetLines.ministry,
      ministryCode: budgetLines.ministryCode,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
      allocatedAe: sql<number>`SUM(allocated_ae)`,
      executedAe: sql<number>`SUM(executed_ae)`,
    })
    .from(budgetLines)
    .where(eq(budgetLines.year, year))
    .groupBy(budgetLines.ministry, budgetLines.ministryCode)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
}

export async function getBudgetByProgram(year: number, ministryCode: string) {
  return db
    .select({
      program: budgetLines.program,
      programCode: budgetLines.programCode,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
    })
    .from(budgetLines)
    .where(sql`year = ${year} AND ministry_code = ${ministryCode}`)
    .groupBy(budgetLines.program, budgetLines.programCode)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
}

export async function getAvailableBudgetYears() {
  const result = await db
    .selectDistinct({ year: budgetLines.year })
    .from(budgetLines)
    .orderBy(desc(budgetLines.year))
  return result.map((r) => r.year)
}

/** Returns ministry totals for N years — used for year-over-year comparison */
export async function getBudgetYearComparison(years: number[]) {
  return db
    .select({
      year: budgetLines.year,
      ministry: budgetLines.ministry,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
    })
    .from(budgetLines)
    .where(sql`year IN (${sql.join(years.map(y => sql`${y}`), sql`, `)})`)
    .groupBy(budgetLines.year, budgetLines.ministry)
    .orderBy(budgetLines.year, desc(sql<number>`SUM(allocated_cp)`))
}
