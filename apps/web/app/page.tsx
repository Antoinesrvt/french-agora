import { EmbedShell, TricolorBar } from '@agora/ui'
import { Card, CardBody, Chip, Button } from '@/components/heroui'
import {
  BarChart2, ScrollText, Network, Wallet,
  Map, Users, MapPin, Briefcase, ArrowRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getHomeStats } from '@/lib/queries/stats'
import { getLatestScrutin } from '@/lib/queries/votes'
import { HomepageDeputySearch } from '@/components/HomepageDeputySearch'

interface Module {
  href: string
  title: string
  description: string
  source: string
  icon: LucideIcon
  iconClass: string
  stat?: { value: number; label: string }
}

interface PageProps {
  searchParams: Promise<{ embed?: string }>
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k`
  return n.toLocaleString('fr-FR')
}

function fmtDate(d: string | Date | null): string {
  if (!d) return ''
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default async function HomePage({ searchParams }: PageProps) {
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  const [stats, latestScrutin] = await Promise.all([
    getHomeStats().catch(() => null),
    getLatestScrutin().catch(() => null),
  ])

  const MODULES: Module[] = [
    {
      href: '/circonscription',
      title: 'Ma Circonscription',
      description: 'Mon député, projets et marchés publics dans ma circonscription.',
      source: 'INSEE + geo.api.gouv.fr',
      icon: MapPin,
      iconClass: 'bg-warning/10 text-warning',
    },
    {
      href: '/hemicycle',
      title: 'Hémicycle',
      description: 'Votes nominatifs de chaque député, résultats par scrutin et par groupe.',
      source: 'Assemblée Nationale',
      icon: BarChart2,
      iconClass: 'bg-primary/10 text-primary',
      stat: stats?.scrutins ? { value: stats.scrutins, label: 'scrutins' } : undefined,
    },
    {
      href: '/elus',
      title: 'Transparence des élus',
      description: 'Patrimoine, intérêts déclarés, présence en séance et votes associés.',
      source: 'HATVP + AN',
      icon: Users,
      iconClass: 'bg-danger/10 text-danger',
      stat: stats?.deputies ? { value: stats.deputies, label: 'députés' } : undefined,
    },
    {
      href: '/lois',
      title: 'Tracker législatif',
      description: "Cycle de vie complet de chaque projet de loi, du dépôt jusqu'au JO.",
      source: 'AN + Sénat + Legifrance',
      icon: ScrollText,
      iconClass: 'bg-secondary/10 text-secondary',
      stat: stats?.laws ? { value: stats.laws, label: 'projets de loi' } : undefined,
    },
    {
      href: '/partis',
      title: 'Radar des partis',
      description: 'Cohérence de vote par groupe, alliances et profils thématiques.',
      source: 'Assemblée Nationale',
      icon: Network,
      iconClass: 'bg-warning/10 text-warning',
    },
    {
      href: '/budget',
      title: "Budget de l'État",
      description: 'Budget national par ministère et programme — prévu vs exécuté.',
      source: 'data.gouv.fr / DGFIP',
      icon: Wallet,
      iconClass: 'bg-success/10 text-success',
    },
    {
      href: '/infrastructure',
      title: 'Infrastructure',
      description: "Projets d'infrastructure par région, état d'avancement et financements.",
      source: 'transport.data.gouv.fr',
      icon: Map,
      iconClass: 'bg-primary/10 text-primary',
      stat: stats?.infraProjects ? { value: stats.infraProjects, label: 'projets' } : undefined,
    },
    {
      href: '/marches',
      title: 'Marchés publics',
      description: 'Contrats publics > 25 000 €, attributaires, montants et localisation.',
      source: 'DECP — data.gouv.fr',
      icon: Briefcase,
      iconClass: 'bg-success/10 text-success',
      stat: stats?.contracts ? { value: stats.contracts, label: 'contrats' } : undefined,
    },
  ]

  return (
    <EmbedShell naked={isEmbed}>
      <div className="mx-auto w-full max-w-screen-xl px-6 py-16">
        {/* Hero */}
        <div className="mb-14 flex flex-col items-center gap-6 text-center">
          <TricolorBar orientation="horizontal" />
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">Agora</h1>
            <p className="mx-auto max-w-sm text-base text-default-500">
              Le tableau de bord civique open source pour comprendre ce qui se passe vraiment en France.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Chip size="sm" variant="flat" color="primary">Données publiques</Chip>
            <Chip size="sm" variant="flat">Open source</Chip>
            <Chip size="sm" variant="flat">iFrame-ready</Chip>
          </div>

          {/* Deputy search CTA */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <p className="text-sm font-medium text-default-600">Trouvez votre député</p>
            <HomepageDeputySearch />
          </div>
        </div>

        {/* Dernier vote à l'Assemblée Nationale */}
        {latestScrutin && (
          <div className="mb-8">
            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-default-400">
              Dernier vote à l&apos;Assemblée Nationale
            </p>
            <Card
              shadow="none"
              className="border border-divider"
              style={{ borderLeftWidth: '4px', borderLeftColor: 'var(--france-blue)' }}
            >
              <CardBody className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground line-clamp-2">
                    {latestScrutin.title.length > 80
                      ? `${latestScrutin.title.slice(0, 80)}…`
                      : latestScrutin.title}
                  </p>
                  <p className="text-xs text-default-400">{fmtDate(latestScrutin.date)}</p>
                  <div className="flex flex-wrap gap-2">
                    {latestScrutin.forCount != null && (
                      <Chip size="sm" color="success" variant="flat">
                        Pour : {latestScrutin.forCount}
                      </Chip>
                    )}
                    {latestScrutin.againstCount != null && (
                      <Chip size="sm" color="danger" variant="flat">
                        Contre : {latestScrutin.againstCount}
                      </Chip>
                    )}
                    {latestScrutin.abstentionCount != null && (
                      <Chip size="sm" color="warning" variant="flat">
                        Abstentions : {latestScrutin.abstentionCount}
                      </Chip>
                    )}
                    {latestScrutin.result && (
                      <Chip
                        size="sm"
                        color={latestScrutin.result === 'adopted' ? 'success' : 'danger'}
                        variant="bordered"
                      >
                        {latestScrutin.result === 'adopted' ? 'Adopté' : 'Rejeté'}
                      </Chip>
                    )}
                  </div>
                </div>
                <Button
                  as="a"
                  href={`/hemicycle?scrutin_id=${latestScrutin.id}`}
                  size="sm"
                  color="primary"
                  variant="flat"
                  endContent={<ArrowRight size={14} />}
                  className="shrink-0 self-start sm:self-center"
                >
                  Voir le vote
                </Button>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Module grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((module) => {
            const Icon = module.icon
            return (
              <a key={module.href} href={module.href} className="group block">
                <Card
                  shadow="none"
                  className="h-full border border-divider transition-all group-hover:border-default-300 group-hover:shadow-sm"
                >
                  <CardBody className="gap-4 p-5">
                    <div className="flex items-start justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${module.iconClass}`}>
                        <Icon size={19} />
                      </div>
                      <ArrowRight
                        size={15}
                        className="mt-0.5 text-default-300 transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-semibold text-foreground">{module.title}</p>
                      <p className="text-xs leading-relaxed text-default-400">{module.description}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-default-300">{module.source}</p>
                      {module.stat && (
                        <span className="text-xs font-medium tabular-nums text-default-500">
                          {fmt(module.stat.value)} {module.stat.label}
                        </span>
                      )}
                    </div>
                  </CardBody>
                </Card>
              </a>
            )
          })}
        </div>

        <p className="mt-12 text-center text-xs text-default-400">
          Chaque module est embeddable en iFrame —{' '}
          <code className="rounded bg-default-100 px-1.5 py-0.5 font-mono text-default-500">?embed=true</code>
        </p>
      </div>
    </EmbedShell>
  )
}
