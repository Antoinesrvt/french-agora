/**
 * One-shot job runner — used by the `agora sync <job>` CLI command.
 * Usage: tsx apps/workers/src/run-job.ts <job-name>
 */
import { syncGroups } from './jobs/sync-groups'
import { syncDeputies } from './jobs/sync-deputies'
import { syncVotes } from './jobs/sync-votes'
import { syncLaws } from './jobs/sync-laws'
import { syncHatvp } from './jobs/sync-hatvp'
import { syncBudget } from './jobs/sync-budget'
import { syncProcurement } from './jobs/sync-procurement'
import { syncInfrastructure } from './jobs/sync-infrastructure'
import { runWithLogging } from './sync-logger'

const JOBS: Record<string, () => Promise<void>> = {
  groups: syncGroups,
  deputies: syncDeputies,
  votes: syncVotes,
  laws: syncLaws,
  hatvp: syncHatvp,
  budget: syncBudget,
  procurement: syncProcurement,
  infrastructure: syncInfrastructure,
  // aliases
  'sync-groups': syncGroups,
  'sync-deputies': syncDeputies,
  'sync-votes': syncVotes,
  'sync-laws': syncLaws,
  'sync-hatvp': syncHatvp,
  'sync-budget': syncBudget,
  'sync-procurement': syncProcurement,
  'sync-infrastructure': syncInfrastructure,
}

const jobName = process.argv[2]

if (!jobName) {
  console.error('Usage: tsx run-job.ts <job-name>')
  console.error('Available jobs:', Object.keys(JOBS).filter((k) => !k.startsWith('sync-')).join(', '))
  process.exit(1)
}

const fn = JOBS[jobName]
if (!fn) {
  console.error(`Unknown job: "${jobName}"`)
  console.error('Available jobs:', Object.keys(JOBS).filter((k) => !k.startsWith('sync-')).join(', '))
  process.exit(1)
}

runWithLogging(jobName, fn)
  .then(() => process.exit(0))
  .catch((err: unknown) => {
    console.error('Job failed:', err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
