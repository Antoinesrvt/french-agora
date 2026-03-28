import { startScheduler } from './scheduler.js'
import { syncDeputies } from './jobs/sync-deputies.js'
import { syncVotes } from './jobs/sync-votes.js'
import { syncLaws } from './jobs/sync-laws.js'
import { syncHatvp } from './jobs/sync-hatvp.js'
import { logger } from './logger.js'

const env = (key: string, fallback: string) => process.env[key] ?? fallback

logger.info('startup', 'Agora workers starting', {
  node: process.version,
  env: process.env['NODE_ENV'] ?? 'development',
})

startScheduler([
  {
    name: 'sync-deputies',
    schedule: env('SYNC_DEPUTIES_CRON', '0 3 * * *'),
    fn: syncDeputies,
    runOnStart: true,
  },
  {
    name: 'sync-votes',
    // Every 30 minutes during session, nightly otherwise
    schedule: env('SYNC_VOTES_CRON', '*/30 * * * *'),
    fn: syncVotes,
    runOnStart: true,
  },
  {
    name: 'sync-laws',
    schedule: env('SYNC_LAWS_CRON', '0 4 * * *'),
    fn: syncLaws,
    runOnStart: false,
  },
  {
    name: 'sync-hatvp',
    // Weekly on Monday — HATVP data doesn't change often
    schedule: env('SYNC_HATVP_CRON', '0 5 * * 1'),
    fn: syncHatvp,
    runOnStart: false,
  },
])
