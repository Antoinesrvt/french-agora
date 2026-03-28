import { bigint, date, jsonb, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { deputies } from './deputies.js'

export const hatvpDeclarations = pgTable('hatvp_declarations', {
  id: varchar('id', { length: 100 }).primaryKey(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  position: varchar('position', { length: 300 }),
  mandateStart: date('mandate_start'),
  mandateEnd: date('mandate_end'),
  patrimoineEstimate: bigint('patrimoine_estimate', { mode: 'number' }),
  interests: jsonb('interests').$type<HatvpInterest[]>(),
  deputyId: varchar('deputy_id', { length: 50 }).references(() => deputies.id),
  declarationType: varchar('declaration_type', { length: 50 }),
  declaredAt: timestamp('declared_at'),
  rawData: jsonb('raw_data'),
  syncedAt: timestamp('synced_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export interface HatvpInterest {
  type: string
  label: string
  sector?: string
  company?: string
  role?: string
  sharePercentage?: number
  annualIncome?: number
}

export type HatvpDeclaration = typeof hatvpDeclarations.$inferSelect
export type NewHatvpDeclaration = typeof hatvpDeclarations.$inferInsert
