'use client'

import { TricolorBar } from '@agora/ui'
import { Card, CardBody, Chip, Link } from '@/components/heroui'
import {
  BarChart2,
  ScrollText,
  Network,
  Wallet,
  Map,
  Users,
  MapPin,
  Briefcase,
  ArrowRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface Module {
  href: string
  title: string
  description: string
  source: string
  icon: LucideIcon
  iconClass: string
}

const MODULES: Module[] = [
  {
    href: '/hemicycle',
    title: 'Hémicycle',
    description: 'Votes nominatifs de chaque député, résultats par scrutin et par groupe.',
    source: 'Assemblée Nationale',
    icon: BarChart2,
    iconClass: 'bg-primary/10 text-primary',
  },
  {
    href: '/lois',
    title: 'Tracker législatif',
    description: "Cycle de vie complet de chaque projet de loi, du dépôt jusqu'au JO.",
    source: 'AN + Sénat + Legifrance',
    icon: ScrollText,
    iconClass: 'bg-secondary/10 text-secondary',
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
  },
  {
    href: '/elus',
    title: 'Transparence des élus',
    description: 'Patrimoine, intérêts déclarés, présence en séance et votes associés.',
    source: 'HATVP + AN',
    icon: Users,
    iconClass: 'bg-danger/10 text-danger',
  },
  {
    href: '/circonscription',
    title: 'Ma circonscription',
    description: 'Mon député, projets et marchés publics dans ma circonscription.',
    source: 'INSEE + geo.api.gouv.fr',
    icon: MapPin,
    iconClass: 'bg-warning/10 text-warning',
  },
  {
    href: '/marches',
    title: 'Marchés publics',
    description: 'Contrats publics > 25 000 €, attributaires, montants et localisation.',
    source: 'DECP — data.gouv.fr',
    icon: Briefcase,
    iconClass: 'bg-success/10 text-success',
  },
]

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-screen-xl px-6 py-16">
      {/* Hero */}
      <div className="mb-16 flex flex-col items-center gap-5 text-center">
        <TricolorBar orientation="horizontal" />
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Agora</h1>
          <p className="mx-auto max-w-sm text-base text-default-500">
            Le tableau de bord civique open source pour comprendre ce qui se passe vraiment en
            France.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Chip size="sm" variant="flat" color="primary">
            Données publiques
          </Chip>
          <Chip size="sm" variant="flat">
            Open source
          </Chip>
          <Chip size="sm" variant="flat">
            iFrame-ready
          </Chip>
        </div>
      </div>

      {/* Module grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((module) => {
          const Icon = module.icon
          return (
            <Card
              key={module.href}
              as={Link}
              href={module.href}
              isPressable
              shadow="none"
              className="group border border-divider transition-all hover:border-default-300 hover:shadow-sm"
            >
              <CardBody className="gap-4 p-5">
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${module.iconClass}`}
                  >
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
                <p className="text-xs text-default-300">{module.source}</p>
              </CardBody>
            </Card>
          )
        })}
      </div>

      {/* Embed note */}
      <p className="mt-12 text-center text-xs text-default-400">
        Chaque module est embeddable en iFrame —{' '}
        <code className="rounded bg-default-100 px-1.5 py-0.5 font-mono text-default-500">
          ?embed=true
        </code>
      </p>
    </div>
  )
}
