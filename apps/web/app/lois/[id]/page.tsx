import { notFound } from 'next/navigation'
import { Chip, Card, CardBody } from '@/components/heroui'
import { EmbedShell } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { LawTimeline } from '@/components/charts/LawTimeline'
import { getLawById } from '@/lib/queries/laws'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ embed?: string }>
}

export default async function LawDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  await searchParams

  const law = await getLawById(id)
  if (!law) notFound()

  return (
    <EmbedShell title={law.title} source="AN + Sénat + Legifrance">
      <PageHeader
        title={law.title}
        description={law.shortTitle ?? undefined}
        source="AN + Sénat + Legifrance"
        lastUpdated={law.updatedAt ? new Date(law.updatedAt).toLocaleDateString('fr-FR') : undefined}
        back={{ href: '/lois', label: 'Tracker législatif' }}
      />
      <PageContent>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Timeline */}
          <Card shadow="none" className="col-span-1 border border-divider lg:col-span-2">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Parcours législatif
              </p>
              <LawTimeline stages={law.stages} status={law.status} />
            </CardBody>
          </Card>

          {/* Metadata */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-3 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Détails
              </p>
              <div className="flex flex-col gap-2 text-sm">
                {law.originChamber && (
                  <div className="flex items-center justify-between">
                    <span className="text-default-500">Chambre d'origine</span>
                    <Chip size="sm" variant="flat">{law.originChamber}</Chip>
                  </div>
                )}
                {law.legislature && (
                  <div className="flex items-center justify-between">
                    <span className="text-default-500">Législature</span>
                    <span className="font-medium">{law.legislature}e</span>
                  </div>
                )}
                {law.depositedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-default-500">Déposée le</span>
                    <span className="font-medium">
                      {new Date(law.depositedAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
                {law.promulgatedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-default-500">Promulguée le</span>
                    <span className="font-medium text-success">
                      {new Date(law.promulgatedAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
                {law.joUrl && (
                  <a
                    href={law.joUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary text-xs underline"
                  >
                    Voir au Journal Officiel
                  </a>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </PageContent>
    </EmbedShell>
  )
}
