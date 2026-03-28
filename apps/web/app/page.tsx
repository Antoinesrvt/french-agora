import { Nav } from '@/components/Nav'
import { TricolorBar } from '@agora/ui'
import { Card, CardBody, Chip, Link } from '@heroui/react'

const MODULES = [
  {
    href: '/hemicycle',
    title: 'Hémicycle',
    description: 'Votes nominatifs de chaque député, résultats par scrutin et par groupe.',
    icon: '🗳️',
    source: 'Assemblée Nationale',
  },
  {
    href: '/lois',
    title: 'Tracker législatif',
    description: "Cycle de vie complet de chaque projet de loi, de son dépôt jusqu'au JO.",
    icon: '📋',
    source: 'AN + Sénat + Legifrance',
  },
  {
    href: '/partis',
    title: 'Radar des partis',
    description: 'Cohérence de vote par groupe, alliances inattendues, profils thématiques.',
    icon: '🧩',
    source: 'Assemblée Nationale',
  },
  {
    href: '/budget',
    title: 'Budget de l\'État',
    description: "Visualisation treemap et sankey du budget national par ministère et programme.",
    icon: '💰',
    source: 'data.gouv.fr',
  },
  {
    href: '/infrastructure',
    title: 'Infrastructure',
    description: 'Projets d\'infrastructure par région, état d\'avancement et financements.',
    icon: '🗺️',
    source: 'transport.data.gouv.fr',
  },
  {
    href: '/elus',
    title: 'Transparence des élus',
    description: 'Patrimoine, intérêts déclarés, présence en séance, et votes associés.',
    icon: '🔍',
    source: 'HATVP + AN',
  },
  {
    href: '/circonscription',
    title: 'Ma circonscription',
    description: 'Profil socio-économique, mon député, projets et marchés publics locaux.',
    icon: '🏘️',
    source: 'INSEE + geo.api.gouv.fr',
  },
  {
    href: '/marches',
    title: 'Marchés publics',
    description: 'Contrats publics >25 000 €, attributaires, montants, et localisation.',
    icon: '📊',
    source: 'DECP data.gouv.fr',
  },
]

export default function HomePage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-12">
        {/* Hero */}
        <div className="mb-12 flex flex-col items-center gap-3 text-center">
          <TricolorBar orientation="horizontal" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Agora</h1>
          <p className="mx-auto max-w-xl text-lg text-default-500">
            Le tableau de bord civique open source pour comprendre ce qui se passe vraiment
            en France. Données publiques, visualisations claires, accès libre.
          </p>
        </div>

        {/* Module grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULES.map((module) => (
            <Card
              key={module.href}
              as={Link}
              href={module.href}
              isPressable
              className="border border-divider"
            >
              <CardBody className="gap-3 p-5">
                <div className="flex items-start justify-between">
                  <span className="text-2xl">{module.icon}</span>
                  <Chip size="sm" variant="flat" color="default">
                    {module.source}
                  </Chip>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{module.title}</p>
                  <p className="mt-1 text-sm text-default-500">{module.description}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        {/* iFrame note */}
        <p className="mt-8 text-center text-xs text-default-400">
          Chaque module est embeddable via iFrame — ajoutez{' '}
          <code className="rounded-small bg-default-100 px-1 py-0.5 text-default-600">
            ?embed=true
          </code>{' '}
          à n&apos;importe quelle URL.
        </p>
      </main>
    </>
  )
}
