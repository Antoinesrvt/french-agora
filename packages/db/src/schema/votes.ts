import {
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  timestamp,
  unique,
  varchar,
} from 'drizzle-orm/pg-core'
import { deputies } from './deputies.js'
import { laws } from './laws.js'

export const scrutins = pgTable('scrutins', {
  id: varchar('id', { length: 50 }).primaryKey(),
  date: date('date').notNull(),
  title: varchar('title', { length: 1000 }).notNull(),
  description: varchar('description', { length: 2000 }),
  lawId: varchar('law_id', { length: 50 }).references(() => laws.id),
  legislature: varchar('legislature', { length: 10 }),
  result: varchar('result', { length: 20 }).notNull(),
  forCount: integer('for_count').notNull().default(0),
  againstCount: integer('against_count').notNull().default(0),
  abstentionCount: integer('abstention_count').notNull().default(0),
  missingCount: integer('missing_count').notNull().default(0),
  rawData: jsonb('raw_data'),
  syncedAt: timestamp('synced_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const deputyVotes = pgTable(
  'deputy_votes',
  {
    id: serial('id').primaryKey(),
    scrutinId: varchar('scrutin_id', { length: 50 })
      .notNull()
      .references(() => scrutins.id, { onDelete: 'cascade' }),
    deputyId: varchar('deputy_id', { length: 50 })
      .notNull()
      .references(() => deputies.id),
    // for | against | abstention | missing | excused
    position: varchar('position', { length: 20 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    unique('deputy_votes_unique').on(table.scrutinId, table.deputyId),
    index('deputy_votes_scrutin_idx').on(table.scrutinId),
    index('deputy_votes_deputy_idx').on(table.deputyId),
  ],
)

export type Scrutin = typeof scrutins.$inferSelect
export type NewScrutin = typeof scrutins.$inferInsert
export type DeputyVote = typeof deputyVotes.$inferSelect
export type NewDeputyVote = typeof deputyVotes.$inferInsert
