import { db, procurementContracts } from '@agora/db'
import { desc, sql, ilike, and, eq } from 'drizzle-orm'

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
