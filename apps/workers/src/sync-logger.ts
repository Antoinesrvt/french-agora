import { db, syncRuns } from '@agora/db'
import { eq } from 'drizzle-orm'

/**
 * Wraps a job function with DB logging.
 * Inserts a 'running' row before execution, updates to 'success' or 'error' after.
 * Re-throws errors so callers can handle them.
 */
export async function runWithLogging(job: string, fn: () => Promise<void>): Promise<void> {
  const startedAt = Date.now()
  const rows = await db.insert(syncRuns).values({ job, status: 'running' }).returning({ id: syncRuns.id })
  const runId = rows[0]?.id

  try {
    await fn()
    if (runId !== undefined) {
      await db
        .update(syncRuns)
        .set({ status: 'success', completedAt: new Date(), durationMs: Date.now() - startedAt })
        .where(eq(syncRuns.id, runId))
    }
  } catch (err) {
    if (runId !== undefined) {
      await db
        .update(syncRuns)
        .set({
          status: 'error',
          completedAt: new Date(),
          durationMs: Date.now() - startedAt,
          error: err instanceof Error ? err.message : String(err),
        })
        .where(eq(syncRuns.id, runId))
    }
    throw err
  }
}
