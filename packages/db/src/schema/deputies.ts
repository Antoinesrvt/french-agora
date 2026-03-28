import { boolean, date, jsonb, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { parliamentaryGroups } from './groups.js'

export const deputies = pgTable('deputies', {
  id: varchar('id', { length: 50 }).primaryKey(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  groupId: varchar('group_id', { length: 50 }).references(() => parliamentaryGroups.id),
  constituencyCode: varchar('constituency_code', { length: 20 }),
  constituencyLabel: varchar('constituency_label', { length: 200 }),
  department: varchar('department', { length: 100 }),
  region: varchar('region', { length: 100 }),
  photoUrl: varchar('photo_url', { length: 500 }),
  birthDate: date('birth_date'),
  isActive: boolean('is_active').notNull().default(true),
  legislature: varchar('legislature', { length: 10 }),
  rawData: jsonb('raw_data'),
  syncedAt: timestamp('synced_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type Deputy = typeof deputies.$inferSelect
export type NewDeputy = typeof deputies.$inferInsert
