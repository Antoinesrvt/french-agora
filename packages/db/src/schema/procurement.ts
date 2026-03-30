import { date, decimal, index, jsonb, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'

export const procurementContracts = pgTable(
  'procurement_contracts',
  {
    id: varchar('id', { length: 100 }).primaryKey(),
    // Buyer (acheteur public)
    buyerName: varchar('buyer_name', { length: 400 }).notNull(),
    buyerSiret: varchar('buyer_siret', { length: 14 }),
    buyerType: varchar('buyer_type', { length: 100 }),
    // Supplier (titulaire)
    supplierName: varchar('supplier_name', { length: 400 }),
    supplierSiret: varchar('supplier_siret', { length: 14 }),
    amount: decimal('amount', { precision: 20, scale: 2 }),
    // works | services | supplies
    type: varchar('type', { length: 50 }),
    // open | restricted | negotiated | etc.
    procedure: varchar('procedure', { length: 100 }),
    awardDate: date('award_date'),
    duration: varchar('duration', { length: 50 }),
    region: varchar('region', { length: 100 }),
    department: varchar('department', { length: 100 }),
    // Human-readable contract description (DECP objet field)
    description: varchar('description', { length: 500 }),
    // EU Common Procurement Vocabulary code
    cpv: varchar('cpv', { length: 20 }),
    cpvLabel: varchar('cpv_label', { length: 300 }),
    rawData: jsonb('raw_data'),
    syncedAt: timestamp('synced_at').notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('procurement_buyer_siret_idx').on(table.buyerSiret),
    index('procurement_supplier_siret_idx').on(table.supplierSiret),
    index('procurement_award_date_idx').on(table.awardDate),
    index('procurement_region_idx').on(table.region),
  ],
)

export type ProcurementContract = typeof procurementContracts.$inferSelect
export type NewProcurementContract = typeof procurementContracts.$inferInsert
