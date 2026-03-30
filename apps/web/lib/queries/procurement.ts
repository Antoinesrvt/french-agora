import { db, procurementContracts } from '@agora/db'
import { desc, sql, ilike, and, eq, ne } from 'drizzle-orm'

export async function getProcurementContracts(
  options: {
    region?: string
    type?: string
    search?: string
    buyerName?: string
    limit?: number
    offset?: number
  } = {},
) {
  return db
    .select()
    .from(procurementContracts)
    .where(
      and(
        options.region ? eq(procurementContracts.region, options.region) : undefined,
        options.type ? eq(procurementContracts.type, options.type) : undefined,
        options.buyerName ? ilike(procurementContracts.buyerName, `%${options.buyerName}%`) : undefined,
        options.search
          ? sql`(buyer_name ILIKE ${'%' + options.search + '%'} OR supplier_name ILIKE ${'%' + options.search + '%'})`
          : undefined,
      ),
    )
    .orderBy(desc(procurementContracts.awardDate))
    .limit(options.limit ?? 100)
    .offset(options.offset ?? 0)
}

export async function getTopSuppliers(
  options: { region?: string; limit?: number } = {},
) {
  return db
    .select({
      supplierName: procurementContracts.supplierName,
      supplierSiret: procurementContracts.supplierSiret,
      totalAmount: sql<number>`SUM(amount)`,
      contractCount: sql<number>`COUNT(*)`,
    })
    .from(procurementContracts)
    .where(options.region ? eq(procurementContracts.region, options.region) : undefined)
    .groupBy(procurementContracts.supplierName, procurementContracts.supplierSiret)
    .orderBy(desc(sql<number>`SUM(amount)`))
    .limit(options.limit ?? 20)
}

export async function getProcurementByRegion() {
  return db
    .select({
      region: procurementContracts.region,
      totalAmount: sql<number>`SUM(amount)`,
      contractCount: sql<number>`COUNT(*)`,
    })
    .from(procurementContracts)
    .groupBy(procurementContracts.region)
    .orderBy(desc(sql<number>`SUM(amount)`))
}

export async function getProcurementById(id: string) {
  const rows = await db
    .select()
    .from(procurementContracts)
    .where(eq(procurementContracts.id, id))
    .limit(1)
  return rows[0] ?? null
}

export async function getContractsByBuyer(buyerSiret: string, limit = 5) {
  return db
    .select()
    .from(procurementContracts)
    .where(eq(procurementContracts.buyerSiret, buyerSiret))
    .orderBy(desc(sql<number>`amount`))
    .limit(limit)
}

export async function getContractsBySupplier(supplierSiret: string, limit = 5) {
  return db
    .select()
    .from(procurementContracts)
    .where(eq(procurementContracts.supplierSiret, supplierSiret))
    .orderBy(desc(sql<number>`amount`))
    .limit(limit)
}

export async function getContractsByMonth(options: { region?: string } = {}) {
  return db
    .select({
      month: sql<string>`TO_CHAR(award_date, 'YYYY-MM')`,
      count: sql<number>`COUNT(*)`,
      totalAmount: sql<number>`SUM(amount)`,
    })
    .from(procurementContracts)
    .where(
      and(
        options.region ? eq(procurementContracts.region, options.region) : undefined,
        sql`award_date >= NOW() - INTERVAL '24 months'`,
        sql`award_date IS NOT NULL`,
      ),
    )
    .groupBy(sql`TO_CHAR(award_date, 'YYYY-MM')`)
    .orderBy(sql`TO_CHAR(award_date, 'YYYY-MM') ASC`)
}

export async function getContractTypeBreakdown(options: { region?: string } = {}) {
  return db
    .select({
      type: procurementContracts.type,
      count: sql<number>`COUNT(*)`,
      totalAmount: sql<number>`SUM(amount)`,
    })
    .from(procurementContracts)
    .where(options.region ? eq(procurementContracts.region, options.region) : undefined)
    .groupBy(procurementContracts.type)
    .orderBy(desc(sql<number>`SUM(amount)`))
}

export async function getTopBuyers(options: { region?: string; limit?: number } = {}) {
  return db
    .select({
      buyerName: procurementContracts.buyerName,
      buyerSiret: procurementContracts.buyerSiret,
      totalAmount: sql<number>`SUM(amount)`,
      contractCount: sql<number>`COUNT(*)`,
    })
    .from(procurementContracts)
    .where(options.region ? eq(procurementContracts.region, options.region) : undefined)
    .groupBy(procurementContracts.buyerName, procurementContracts.buyerSiret)
    .orderBy(desc(sql<number>`SUM(amount)`))
    .limit(options.limit ?? 20)
}

export async function getSimilarContracts(options: {
  region: string | null
  type: string | null
  excludeId: string
  limit?: number
}) {
  return db
    .select()
    .from(procurementContracts)
    .where(
      and(
        options.region ? eq(procurementContracts.region, options.region) : undefined,
        options.type ? eq(procurementContracts.type, options.type) : undefined,
        ne(procurementContracts.id, options.excludeId),
      ),
    )
    .orderBy(desc(procurementContracts.awardDate))
    .limit(options.limit ?? 5)
}
