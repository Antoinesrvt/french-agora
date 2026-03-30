import { Card, CardBody, Chip } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { getSyncStatus } from '@/lib/queries/sync'
import { TriggerButton } from './TriggerButton'

function StatusChip({ status }: { status: string | null }) {
  if (!status) return <Chip size="sm" variant="flat" color="default">Jamais exécuté</Chip>
  if (status === 'running') return <Chip size="sm" variant="flat" color="warning">En cours</Chip>
  if (status === 'success') return <Chip size="sm" variant="flat" color="success">Succès</Chip>
  return <Chip size="sm" variant="flat" color="danger">Erreur</Chip>
}

function relativeTime(date: Date): string {
  const diffMs = Date.now() - date.getTime()
  const diffMin = Math.floor(diffMs / 60_000)
  if (diffMin < 1) return 'à l\'instant'
  if (diffMin < 60) return `il y a ${diffMin} min`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return `il y a ${diffH} h`
  const diffD = Math.floor(diffH / 24)
  return `il y a ${diffD} j`
}

function formatDuration(ms: number | null): string {
  if (!ms) return '—'
  if (ms < 1000) return `${ms} ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`
  return `${Math.floor(ms / 60_000)} min ${Math.floor((ms % 60_000) / 1000)} s`
}

export default async function AdminPage() {
  const jobs = await getSyncStatus()

  return (
    <EmbedShell title="Administration" source="interne">
      <PageHeader
        title="Synchronisation des données"
        description="État des jobs de synchronisation et déclenchement manuel"
      />
      <PageContent className="flex flex-col gap-6">
        <Card shadow="none" className="border border-divider">
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-divider">
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Source</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Planification</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Statut</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Dernier run</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Durée</th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-widest text-default-400">Erreur</th>
                    <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-widest text-default-400">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider">
                  {jobs.map((job) => (
                    <tr key={job.key} className="hover:bg-default-50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-foreground">{job.label}</td>
                      <td className="px-5 py-3.5 text-default-400">{job.schedule}</td>
                      <td className="px-5 py-3.5">
                        <StatusChip status={job.lastRun?.status ?? null} />
                      </td>
                      <td className="px-5 py-3.5 text-default-500">
                        {job.lastRun?.completedAt
                          ? relativeTime(new Date(job.lastRun.completedAt))
                          : '—'}
                      </td>
                      <td className="px-5 py-3.5 text-default-400 tabular-nums">
                        {formatDuration(job.lastRun?.durationMs ?? null)}
                      </td>
                      <td className="max-w-xs px-5 py-3.5">
                        {job.lastRun?.error ? (
                          <p className="truncate text-xs text-danger" title={job.lastRun.error}>
                            {job.lastRun.error}
                          </p>
                        ) : (
                          <span className="text-default-300">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {job.fast ? (
                          <TriggerButton job={job.key} />
                        ) : (
                          <span className="text-xs text-default-300">CLI uniquement</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <p className="text-xs text-default-400">
          Les jobs marqués &quot;CLI uniquement&quot; traitent de grands volumes de données et doivent être lancés via{' '}
          <code className="rounded bg-default-100 px-1 py-0.5 font-mono">./agora sync [job]</code>
        </p>
      </PageContent>
    </EmbedShell>
  )
}
