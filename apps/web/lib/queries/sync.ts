import { db, syncRuns, type SyncRun } from '@agora/db'
import { desc, eq, sql } from 'drizzle-orm'

export const ALL_JOBS = [
  { key: 'sync-groups', label: 'Groupes parlementaires', schedule: 'Quotidien 3h00', fast: true },
  { key: 'sync-deputies', label: 'Députés', schedule: 'Quotidien 3h05', fast: true },
  { key: 'sync-votes', label: 'Scrutins & votes', schedule: 'Toutes les 30 min', fast: false },
  { key: 'sync-laws', label: 'Projets de loi', schedule: 'Quotidien 4h00', fast: false },
  { key: 'sync-hatvp', label: 'Déclarations HATVP', schedule: 'Lundi 5h00', fast: true },
  { key: 'sync-budget', label: 'Budget de l\'État', schedule: 'Mensuel 6h00', fast: false },
  { key: 'sync-procurement', label: 'Marchés publics (DECP)', schedule: 'Nuit 2h00', fast: false },
  { key: 'sync-infrastructure', label: 'Projets infrastructure', schedule: 'Mensuel 7h00', fast: false },
] as const

export type JobKey = (typeof ALL_JOBS)[number]['key']

export interface SyncJobStatus {
  key: string
  label: string
  schedule: string
  fast: boolean
  lastRun: SyncRun | null
}

export async function getSyncStatus(): Promise<SyncJobStatus[]> {
  // Get the latest run for each job in one query
  const latestIds = await db
    .select({ job: syncRuns.job, maxId: sql<number>`MAX(${syncRuns.id})`.as('max_id') })
    .from(syncRuns)
    .groupBy(syncRuns.job)

  let latestRuns: SyncRun[] = []
  if (latestIds.length > 0) {
    const ids = latestIds.map((r) => r.maxId)
    latestRuns = await db
      .select()
      .from(syncRuns)
      .where(sql`${syncRuns.id} = ANY(ARRAY[${sql.join(ids.map((id) => sql`${id}`), sql`, `)}]::int[])`)
  }

  const byJob = new Map(latestRuns.map((r) => [r.job, r]))

  return ALL_JOBS.map((job) => ({
    ...job,
    lastRun: byJob.get(job.key) ?? null,
  }))
}

export async function getJobHistory(job: string, limit = 20): Promise<SyncRun[]> {
  return db
    .select()
    .from(syncRuns)
    .where(eq(syncRuns.job, job))
    .orderBy(desc(syncRuns.startedAt))
    .limit(limit)
}
