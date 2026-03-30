import { integer, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'

export const syncRuns = pgTable('sync_runs', {
  id: serial('id').primaryKey(),
  job: varchar('job', { length: 64 }).notNull(),
  status: varchar('status', { length: 16 }).notNull().default('running'), // 'running' | 'success' | 'error'
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  durationMs: integer('duration_ms'),
  rowsSynced: integer('rows_synced'),
  error: text('error'),
})

export type SyncRun = typeof syncRuns.$inferSelect
export type NewSyncRun = typeof syncRuns.$inferInsert
