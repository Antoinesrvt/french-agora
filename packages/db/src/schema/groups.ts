import { boolean, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'

export const parliamentaryGroups = pgTable('parliamentary_groups', {
  id: varchar('id', { length: 50 }).primaryKey(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  name: varchar('name', { length: 200 }).notNull(),
  shortName: varchar('short_name', { length: 20 }),
  color: varchar('color', { length: 7 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type ParliamentaryGroup = typeof parliamentaryGroups.$inferSelect
export type NewParliamentaryGroup = typeof parliamentaryGroups.$inferInsert
