import {
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core'

export const laws = pgTable(
  'laws',
  {
    id: varchar('id', { length: 50 }).primaryKey(),
    slug: varchar('slug', { length: 300 }).notNull().unique(),
    title: text('title').notNull(),
    shortTitle: varchar('short_title', { length: 500 }),
    // deposited | in_committee | first_reading | second_reading | cmp | promulgated | rejected | withdrawn
    status: varchar('status', { length: 30 }).notNull(),
    themes: jsonb('themes').$type<string[]>(),
    // AN | Senat
    originChamber: varchar('origin_chamber', { length: 10 }),
    depositorId: varchar('depositor_id', { length: 50 }),
    depositorType: varchar('depositor_type', { length: 20 }),
    legislature: varchar('legislature', { length: 10 }),
    depositedAt: timestamp('deposited_at'),
    promulgatedAt: timestamp('promulgated_at'),
    joReference: varchar('jo_reference', { length: 200 }),
    joUrl: varchar('jo_url', { length: 500 }),
    rawData: jsonb('raw_data'),
    syncedAt: timestamp('synced_at').notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [index('laws_status_idx').on(table.status), index('laws_themes_idx').on(table.themes)],
)

export const lawStages = pgTable('law_stages', {
  id: serial('id').primaryKey(),
  lawId: varchar('law_id', { length: 50 })
    .notNull()
    .references(() => laws.id, { onDelete: 'cascade' }),
  stage: varchar('stage', { length: 50 }).notNull(),
  chamber: varchar('chamber', { length: 10 }),
  date: timestamp('date'),
  durationDays: integer('duration_days'),
  notes: text('notes'),
  rawData: jsonb('raw_data'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export type Law = typeof laws.$inferSelect
export type NewLaw = typeof laws.$inferInsert
export type LawStage = typeof lawStages.$inferSelect
export type NewLawStage = typeof lawStages.$inferInsert
