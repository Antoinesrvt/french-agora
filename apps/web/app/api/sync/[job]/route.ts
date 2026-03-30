import { spawn } from 'child_process'
import path from 'path'
import { ALL_JOBS } from '@/lib/queries/sync'

// Only fast/small jobs can be triggered on-demand from the web.
// Large jobs (budget 1M rows, procurement 50K, etc.) must run via cron or CLI.
const TRIGGERABLE: Set<string> = new Set(ALL_JOBS.filter((j) => j.fast).map((j) => j.key))

export async function POST(_req: Request, { params }: { params: Promise<{ job: string }> }) {
  const { job } = await params

  if (!TRIGGERABLE.has(job)) {
    return Response.json(
      { error: `Job "${job}" cannot be triggered on-demand. Use the CLI: ./agora sync ${job.replace('sync-', '')}` },
      { status: 400 },
    )
  }

  // Resolve monorepo root from the Next.js working directory (apps/web)
  const root = path.resolve(process.cwd(), '../../')

  const child = spawn('pnpm', ['--filter', '@agora/workers', 'tsx', 'src/run-job.ts', job], {
    cwd: root,
    detached: true,
    stdio: 'ignore',
  })
  child.unref()

  return Response.json({ ok: true, job, message: 'Sync started in background' }, { status: 202 })
}
