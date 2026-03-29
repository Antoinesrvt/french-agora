import { createDataGouvClient, createDataGouvStaticClient } from '@agora/connector-data-gouv'
import { db, infrastructureProjects } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-infrastructure'

/**
 * Infrastructure data sources on data.gouv.fr.
 * Each source maps to a project type in our schema.
 * Dataset IDs are stable identifiers from data.gouv.fr.
 */
const SOURCES = [
  {
    // France Relance infrastructure investments tracking — data.gouv.fr
    datasetId: 'suivi-des-investissements-de-france-relance',
    type: 'other' as const,
    label: 'France Relance investments',
  },
]

interface RawProject {
  // Common fields across datasets (best-effort mapping)
  id?: string
  uid?: string
  nom?: string
  name?: string
  libelle?: string
  titre?: string
  type?: string
  nature?: string
  statut?: string
  status?: string
  etat?: string
  region?: string
  codeRegion?: string
  departement?: string
  commune?: string
  latitude?: number | string
  longitude?: number | string
  lat?: number | string
  lon?: number | string
  lng?: number | string
  montant?: number | string
  budget?: number | string
  cout?: number | string
  montantTotal?: number | string
  dateDebut?: string
  dateFin?: string
  description?: string
}

const TYPE_KEYWORDS: Record<string, string[]> = {
  rail: ['ferroviaire', 'rail', 'sncf', 'train', 'tgv', 'rer', 'metro', 'tram'],
  road: ['routier', 'route', 'autoroute', 'nationale', 'voirie', 'pont'],
  energy: ['énergie', 'energie', 'électrique', 'solaire', 'éolien', 'hydraulique'],
  digital: ['numérique', 'numerique', 'fibre', 'internet', 'télécommunication'],
  housing: ['logement', 'habitat', 'résidentiel', 'immobilier'],
  water: ['eau', 'assainissement', 'hydraulique', 'réseau hydrographique'],
}

function inferType(text: string, defaultType: string): string {
  const lower = text.toLowerCase()
  for (const [type, keywords] of Object.entries(TYPE_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) return type
  }
  return defaultType
}

const STATUS_MAP: Record<string, string> = {
  'en cours': 'in_progress',
  'réalisé': 'completed',
  'réalisée': 'completed',
  'terminé': 'completed',
  'terminée': 'completed',
  'planifié': 'planned',
  'planifiée': 'planned',
  'programmé': 'planned',
  'abandonné': 'abandoned',
  'suspendu': 'suspended',
}

function inferStatus(text: string): string {
  const lower = text.toLowerCase()
  for (const [key, val] of Object.entries(STATUS_MAP)) {
    if (lower.includes(key)) return val
  }
  return 'in_progress'
}

function parseAmount(v: number | string | undefined): number | null {
  if (v === undefined || v === null) return null
  const n = typeof v === 'string' ? parseFloat(v.replace(/[^\d.]/g, '')) : v
  return isNaN(n) ? null : n
}

function parseCoord(v: number | string | undefined): string | null {
  if (v === undefined || v === null || v === '') return null
  const n = typeof v === 'string' ? parseFloat(v) : v
  return isNaN(n) || n === 0 ? null : String(n)
}

function normalizeProject(
  raw: RawProject,
  sourceType: string,
  sourceId: string,
): typeof infrastructureProjects.$inferInsert | null {
  const nameRaw = raw.nom ?? raw.name ?? raw.libelle ?? raw.titre ?? raw.description
  if (!nameRaw) return null

  const name = String(nameRaw).slice(0, 500)
  const id = String(raw.id ?? raw.uid ?? `${sourceId}-${Buffer.from(name).toString('base64').slice(0, 40)}`)
  const typeText = String(raw.type ?? raw.nature ?? sourceType)
  const type = inferType(typeText, sourceType)
  const statusText = String(raw.statut ?? raw.status ?? raw.etat ?? 'en cours')
  const status = inferStatus(statusText)

  return {
    id: id.slice(0, 100),
    name,
    type,
    status,
    description: raw.description?.slice(0, 2000) ?? null,
    region: raw.region ?? raw.codeRegion ?? null,
    department: raw.departement ?? null,
    commune: raw.commune ?? null,
    lat: parseCoord(raw.latitude ?? raw.lat),
    lng: parseCoord(raw.longitude ?? raw.lon ?? raw.lng),
    budgetAllocated: parseAmount(raw.montant ?? raw.budget ?? raw.cout ?? raw.montantTotal),
    budgetSpent: null,
    startDate: raw.dateDebut ?? null,
    endDate: raw.dateFin ?? null,
    sourceId: sourceId,
    sourceName: JOB,
    rawData: raw as unknown as Record<string, unknown>,
    syncedAt: new Date(),
  }
}

export async function syncInfrastructure(): Promise<void> {
  logger.info(JOB, 'Starting infrastructure sync')

  const apiClient = createDataGouvClient()
  const staticClient = createDataGouvStaticClient()

  let totalUpserted = 0

  for (const source of SOURCES) {
    try {
      logger.info(JOB, `Fetching dataset ${source.datasetId} (${source.label})`)

      const dataset = await apiClient
        .get(`datasets/${source.datasetId}/`)
        .json<{ resources: Array<{ url: string; format: string; title: string; last_modified: string }> }>()

      // Pick the most recent JSON resource, fallback to CSV
      const resources = dataset.resources ?? []
      const jsonRes = resources
        .filter((r) => r.format?.toLowerCase() === 'json')
        .sort((a, b) => new Date(b.last_modified).getTime() - new Date(a.last_modified).getTime())[0]
      const csvRes = resources
        .filter((r) => r.format?.toLowerCase() === 'csv')
        .sort((a, b) => new Date(b.last_modified).getTime() - new Date(a.last_modified).getTime())[0]

      const resource = jsonRes ?? csvRes
      if (!resource) {
        logger.error(JOB, `No JSON/CSV resource found for dataset ${source.datasetId}`)
        continue
      }

      logger.info(JOB, `Downloading ${resource.format} resource: ${resource.url}`)

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let rawData: any

      if (resource.format?.toLowerCase() === 'json') {
        rawData = await staticClient.get(resource.url).json()
      } else {
        // CSV: parse with basic split (headers on first line)
        const text = await staticClient.get(resource.url).text()
        rawData = parseCsv(text)
      }

      const items: RawProject[] = Array.isArray(rawData)
        ? rawData
        : (rawData?.data ?? rawData?.features?.map((f: { properties: RawProject }) => f.properties) ?? [])

      logger.info(JOB, `Processing ${items.length} projects from ${source.label}`)

      const CHUNK = 200
      let upserted = 0

      for (let i = 0; i < items.length; i += CHUNK) {
        const chunk = items.slice(i, i + CHUNK)
        const values = chunk
          .map((item) => normalizeProject(item, source.type, source.datasetId))
          .filter((v): v is NonNullable<typeof v> => v !== null)

        if (values.length === 0) continue

        await db
          .insert(infrastructureProjects)
          .values(values)
          .onConflictDoUpdate({
            target: infrastructureProjects.id,
            set: {
              status: sql`excluded.status`,
              budgetAllocated: sql`excluded.budget_allocated`,
              rawData: sql`excluded.raw_data`,
              syncedAt: sql`excluded.synced_at`,
            },
          })

        upserted += values.length
      }

      logger.info(JOB, `Upserted ${upserted} projects from ${source.label}`)
      totalUpserted += upserted
    } catch (err) {
      logger.error(
        JOB,
        `Failed to sync source ${source.label}`,
        err instanceof Error ? err.message : String(err),
      )
    }
  }

  logger.info(JOB, `Infrastructure sync complete — ${totalUpserted} total projects`)
}

/** Minimal CSV parser (handles quoted fields, UTF-8) */
function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []

  const separator = lines[0]!.includes(';') ? ';' : ','
  const headers = splitCsvLine(lines[0]!, separator)
  const result: Record<string, string>[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = splitCsvLine(lines[i]!, separator)
    if (values.length < 2) continue
    const row: Record<string, string> = {}
    headers.forEach((h, idx) => {
      row[h.trim().replace(/^"|"$/g, '')] = (values[idx] ?? '').trim().replace(/^"|"$/g, '')
    })
    result.push(row)
  }

  return result
}

function splitCsvLine(line: string, sep: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === sep && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current)
  return result
}
