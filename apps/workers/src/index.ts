import { startScheduler } from './scheduler'
import { syncGroups } from './jobs/sync-groups'
import { syncDeputies } from './jobs/sync-deputies'
import { syncVotes } from './jobs/sync-votes'
import { syncLaws } from './jobs/sync-laws'
import { syncHatvp } from './jobs/sync-hatvp'
import { syncBudget } from './jobs/sync-budget'
import { syncProcurement } from './jobs/sync-procurement'
import { syncInfrastructure } from './jobs/sync-infrastructure'
import { syncInfrastructureDgcl } from './jobs/sync-infrastructure-dgcl'
import { logger } from './logger'

const env = (key: string, fallback: string) => process.env[key] ?? fallback

logger.info('startup', 'Agora workers starting', {
  node: process.version,
  env: process.env['NODE_ENV'] ?? 'development',
})

startScheduler([
  {
    // Must run before sync-deputies — deputies FK → parliamentary_groups
    name: 'sync-groups',
    schedule: env('SYNC_GROUPS_CRON', '0 3 * * *'),
    fn: syncGroups,
    runOnStart: true,
  },
  {
    name: 'sync-deputies',
    schedule: env('SYNC_DEPUTIES_CRON', '5 3 * * *'),
    fn: syncDeputies,
    runOnStart: true,
  },
  {
    name: 'sync-votes',
    // Every 30 minutes — votes update frequently during sessions
    schedule: env('SYNC_VOTES_CRON', '*/30 * * * *'),
    fn: syncVotes,
    runOnStart: true,
  },
  {
    name: 'sync-laws',
    schedule: env('SYNC_LAWS_CRON', '0 4 * * *'),
    fn: syncLaws,
    runOnStart: true,
  },
  {
    name: 'sync-hatvp',
    // Weekly on Monday — HATVP data updates rarely
    schedule: env('SYNC_HATVP_CRON', '0 5 * * 1'),
    fn: syncHatvp,
    runOnStart: true,
  },
  {
    name: 'sync-budget',
    // Monthly on the 1st — budget data is published annually
    schedule: env('SYNC_BUDGET_CRON', '0 6 1 * *'),
    fn: syncBudget,
    runOnStart: true,
  },
  {
    name: 'sync-procurement',
    // Nightly at 2am — DECP is updated daily
    schedule: env('SYNC_PROCUREMENT_CRON', '0 2 * * *'),
    fn: syncProcurement,
    runOnStart: true,
  },
  {
    name: 'sync-infrastructure',
    // Monthly on the 1st — France Relance historical data (2020-2022)
    schedule: env('SYNC_INFRASTRUCTURE_CRON', '0 7 1 * *'),
    fn: syncInfrastructure,
    runOnStart: false,
  },
  {
    name: 'sync-infrastructure-dgcl',
    // Weekly on Sunday — DGCL DETR/DSIL data updated annually, weekly check is fine
    schedule: env('SYNC_INFRASTRUCTURE_DGCL_CRON', '0 8 * * 0'),
    fn: syncInfrastructureDgcl,
    runOnStart: true,
  },
])
