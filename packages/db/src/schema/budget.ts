import { bigint, index, integer, jsonb, pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core'

export const budgetLines = pgTable(
  'budget_lines',
  {
    id: serial('id').primaryKey(),
    year: integer('year').notNull(),
    ministry: varchar('ministry', { length: 300 }).notNull(),
    ministryCode: varchar('ministry_code', { length: 20 }),
    mission: varchar('mission', { length: 300 }),
    missionCode: varchar('mission_code', { length: 20 }),
    program: varchar('program', { length: 300 }),
    programCode: varchar('program_code', { length: 20 }),
    action: varchar('action', { length: 300 }),
    actionCode: varchar('action_code', { length: 20 }),
    // Autorisations d'engagement (AE)
    allocatedAe: bigint('allocated_ae', { mode: 'number' }),
    // Crédits de paiement (CP)
    allocatedCp: bigint('allocated_cp', { mode: 'number' }),
    executedAe: bigint('executed_ae', { mode: 'number' }),
    executedCp: bigint('executed_cp', { mode: 'number' }),
    rawData: jsonb('raw_data'),
    syncedAt: timestamp('synced_at').notNull().defaultNow(),
  },
  (table) => [
    index('budget_lines_year_idx').on(table.year),
    index('budget_lines_ministry_idx').on(table.ministry),
  ],
)

export type BudgetLine = typeof budgetLines.$inferSelect
export type NewBudgetLine = typeof budgetLines.$inferInsert
