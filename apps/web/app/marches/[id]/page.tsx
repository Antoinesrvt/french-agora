import { notFound } from 'next/navigation'
import { ExternalLink } from 'lucide-react'
import { Card, CardBody } from '@/components/heroui'
import { EmbedShell, DataBadge } from '@agora/ui'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageContent } from '@/components/ui/PageContent'
import { StatCard } from '@/components/ui/StatCard'
import { MarchesTable } from '@/app/marches/MarchesTable'
import {
  getProcurementById,
  getContractsByBuyer,
  getContractsBySupplier,
  getSimilarContracts,
} from '@/lib/queries/procurement'

interface PageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ embed?: string }>
}

function formatAmount(n: number | null | undefined): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M€`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)} k€`
  return `${n.toLocaleString('fr-FR')} €`
}

/** Format SIRET as "XXX XXX XXX XXXXX" */
function formatSiret(siret: string | null): string {
  if (!siret) return '—'
  const s = siret.replace(/\D/g, '')
  if (s.length !== 14) return siret
  return `${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6, 9)} ${s.slice(9)}`
}

function typeLabel(type: string | null): string {
  switch (type) {
    case 'works':
      return 'Travaux'
    case 'supplies':
      return 'Fournitures'
    case 'services':
      return 'Services'
    default:
      return type ?? '—'
  }
}

function procedureLabel(p: string | null): string {
  switch (p) {
    case 'open':
      return 'Appel d\'offres ouvert'
    case 'restricted':
      return 'Appel d\'offres restreint'
    case 'negotiated':
      return 'Procédure négociée'
    case 'adapted':
      return 'Procédure adaptée (MAPA)'
    default:
      return p ?? '—'
  }
}

interface SiretInfoProps {
  name: string | null
  siret: string | null
}

function SiretInfo({ name, siret }: SiretInfoProps) {
  const nameIsPlaceholder = name?.startsWith('SIRET ')
  return (
    <div className="flex flex-col gap-1">
      {nameIsPlaceholder ? (
        <p className="text-xs text-default-400 italic">Nom non disponible dans les données DECP 2026</p>
      ) : (
        <p className="font-medium text-foreground">{name ?? '—'}</p>
      )}
      {siret && (
        <div className="flex items-center gap-2">
          <code className="rounded bg-default-100 px-1.5 py-0.5 font-mono text-xs text-default-600">
            {formatSiret(siret)}
          </code>
          <a
            href={`https://annuaire-entreprises.data.gouv.fr/entreprise/${siret}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline"
          >
            Annuaire entreprises
            <ExternalLink size={10} className="inline" />
          </a>
        </div>
      )}
    </div>
  )
}

export default async function MarcheDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { embed } = await searchParams
  const isEmbed = embed === 'true'

  const contract = await getProcurementById(decodeURIComponent(id))
  if (!contract) notFound()

  const [buyerContracts, supplierContracts, similarContracts] = await Promise.all([
    contract.buyerSiret
      ? getContractsByBuyer(contract.buyerSiret, 6).then((rows) =>
          rows.filter((r) => r.id !== contract.id).slice(0, 5),
        )
      : Promise.resolve([]),
    contract.supplierSiret
      ? getContractsBySupplier(contract.supplierSiret, 6).then((rows) =>
          rows.filter((r) => r.id !== contract.id).slice(0, 5),
        )
      : Promise.resolve([]),
    getSimilarContracts({
      region: contract.region,
      type: contract.type,
      excludeId: contract.id,
      limit: 5,
    }),
  ])

  const title =
    contract.description
      ? contract.description.slice(0, 80) + (contract.description.length > 80 ? '…' : '')
      : `Contrat #${contract.id}`

  return (
    <EmbedShell naked={isEmbed} title={title} source="DECP — data.gouv.fr">
      <PageHeader
        title={title}
        description={`Marché public — ${typeLabel(contract.type)}`}
        source="DECP — data.gouv.fr"
        back={{ href: '/marches', label: 'Retour aux marchés publics' }}
      />

      <PageContent className="flex flex-col gap-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Montant" value={formatAmount(Number(contract.amount ?? 0))} color="primary" />
          <StatCard label="Date d'attribution" value={contract.awardDate ?? '—'} />
          <StatCard label="Durée" value={contract.duration ?? '—'} />
          <StatCard label="Type de marché" value={typeLabel(contract.type)} />
        </div>

        {/* Acheteur + Titulaire */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Acheteur */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Acheteur</p>
              <SiretInfo name={contract.buyerName} siret={contract.buyerSiret} />
              <div className="flex flex-wrap gap-2">
                {contract.buyerType && (
                  <DataBadge label="Type" value={contract.buyerType} />
                )}
                {contract.department && (
                  <DataBadge label="Département" value={contract.department} />
                )}
                {contract.region && (
                  <DataBadge label="Région" value={contract.region} />
                )}
              </div>

              {buyerContracts.length > 0 && (
                <div className="mt-2">
                  <p className="mb-2 text-xs font-medium text-default-400">
                    Autres marchés de cet acheteur
                  </p>
                  <MarchesTable contracts={buyerContracts} />
                </div>
              )}
            </CardBody>
          </Card>

          {/* Titulaire */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">Titulaire</p>
              <SiretInfo name={contract.supplierName} siret={contract.supplierSiret} />

              {supplierContracts.length > 0 && (
                <div className="mt-2">
                  <p className="mb-2 text-xs font-medium text-default-400">
                    Autres marchés de ce titulaire
                  </p>
                  <MarchesTable contracts={supplierContracts} />
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Contract details */}
        <Card shadow="none" className="border border-divider">
          <CardBody className="gap-4 p-6">
            <p className="text-xs font-medium uppercase tracking-widest text-default-400">Détails du contrat</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs text-default-400">Objet</p>
                <p className="mt-0.5 text-sm text-foreground">{contract.description ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-default-400">Procédure</p>
                <p className="mt-0.5 text-sm text-foreground">{procedureLabel(contract.procedure)}</p>
              </div>
              <div>
                <p className="text-xs text-default-400">Code CPV</p>
                <p className="mt-0.5 text-sm text-foreground">
                  {contract.cpv
                    ? `${contract.cpv}${contract.cpvLabel ? ` — ${contract.cpvLabel}` : ''}`
                    : '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-default-400">Durée</p>
                <p className="mt-0.5 text-sm text-foreground">{contract.duration ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-default-400">Date d'attribution</p>
                <p className="mt-0.5 text-sm text-foreground">{contract.awardDate ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-default-400">Région / Département</p>
                <p className="mt-0.5 text-sm text-foreground">
                  {[contract.region, contract.department].filter(Boolean).join(' / ') || '—'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Similar contracts */}
        {similarContracts.length > 0 && (
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Marchés similaires dans la même région
              </p>
              <MarchesTable contracts={similarContracts} />
            </CardBody>
          </Card>
        )}
      </PageContent>
    </EmbedShell>
  )
}
