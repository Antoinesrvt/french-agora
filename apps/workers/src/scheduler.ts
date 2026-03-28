import cron from 'node-cron'
import { logger } from './logger.js'

type JobFn = () => Promise<void>

interface ScheduledJob {
  name: string
  schedule: string
  fn: JobFn
  runOnStart?: boolean
}

/**
 * Wraps a job function with error handling and logging.
 * Jobs never crash the scheduler — errors are logged and recovered.
 */
function wrapJob(name: string, fn: JobFn): () => void {
  return () => {
    fn().catch((err: unknown) => {
      logger.error(name, 'Job failed', err instanceof Error ? err.message : String(err))
    })
  }
}

export function startScheduler(jobs: ScheduledJob[]): void {
  for (const job of jobs) {
    cron.schedule(job.schedule, wrapJob(job.name, job.fn))
    logger.info('scheduler', `Registered job "${job.name}" on schedule "${job.schedule}"`)

    if (job.runOnStart) {
      logger.info('scheduler', `Running job "${job.name}" immediately on startup`)
      wrapJob(job.name, job.fn)()
    }
  }

  logger.info('scheduler', `${jobs.length} jobs registered — scheduler running`)
}
