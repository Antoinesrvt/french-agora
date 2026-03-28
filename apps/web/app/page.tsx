import { Nav } from '@/components/Nav'
import { Card, CardBody } from '@heroui/react'
import Link from 'next/link'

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
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex h-1 w-24 overflow-hidden rounded-full">
            <div className="flex-1 bg-france-blue" />
            <div className="flex-1 bg-france-white border border-divider" />
            <div className="flex-1 bg-france-red" />
          </div>
          <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">Agora</h1>
          <p className="mx-auto max-w-xl text-lg text-default-500">
            Le tableau de bord civique open source pour comprendre ce qui se passe vraiment
            en France. Données publiques, visualisations claires, accès libre.
          </p>
        </div>

        {/* Module grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULES.map((module) => (
            <Link key={module.href} href={module.href} className="group">
              <Card
                className="h-full border border-divider bg-surface transition-shadow group-hover:shadow-md"
                isPressable
              >
                <CardBody className="gap-2 p-5">
                  <div className="flex items-start justify-between">
                    <span className="text-2xl">{module.icon}</span>
                    <span className="rounded-full border border-divider px-2 py-0.5 text-xs text-default-400">
                      {module.source}
                    </span>
                  </div>
                  <h2 className="font-semibold text-foreground">{module.title}</h2>
                  <p className="text-sm text-default-500">{module.description}</p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>

        {/* iFrame note */}
        <p className="mt-8 text-center text-xs text-default-400">
          Chaque module est embeddable via iFrame — ajoutez{' '}
          <code className="rounded bg-default-100 px-1">?embed=true</code> à n'importe quelle URL.
        </p>
      </main>
    </>
  )
}
