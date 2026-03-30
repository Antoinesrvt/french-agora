import { createDataGouvStaticClient } from '@agora/connector-data-gouv'
import { createGeoClient, fetchCommuneByName } from '@agora/connector-geo'
import { db, infrastructureProjects } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-infrastructure'

/**
 * France Relance investment programs — Opendatasoft grouped records API.
 * Now includes `ministeres` and `code_departement` fields for richer context.
 * Source: https://www.data.gouv.fr/fr/datasets/6136ae10bcd29835412bd965/
 */
const FRANCE_RELANCE_API =
  'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/france-relance-donnees-agregees/records' +
  '?select=mesure%2Cvolet%2Ccode_region%2Ccode_departement%2Cministeres%2Clevel_0%2Cmax(valeur)%20as%20max_val' +
  '&group_by=mesure%2Cvolet%2Ccode_region%2Ccode_departement%2Cministeres%2Clevel_0' +
  '&where=valeur%3E0%20AND%20code_region%20IS%20NOT%20NULL' +
  '&order_by=max(valeur)%20DESC' +
  '&limit=2000'

interface RelanceRecord {
  mesure: string
  volet: string
  code_region: string | null
  code_departement: string | null
  ministeres: string | null
  level_0: string | null
  max_val: number | null
}

const VOLET_TYPE_MAP: Record<string, string> = {
  'Ecologie': 'energy',
  'Compétitivité': 'digital',
  'Cohésion': 'housing',
}

function inferTypeFromVolet(volet: string): string {
  for (const [key, type] of Object.entries(VOLET_TYPE_MAP)) {
    if (volet.toLowerCase().includes(key.toLowerCase())) return type
  }
  return 'other'
}

/**
 * Attempt to geocode a commune name using geo.api.gouv.fr.
 * Returns [lat, lng] or null if not found.
 */
async function geocodeCommune(
  geoClient: ReturnType<typeof createGeoClient>,
  communeName: string,
  departementCode?: string | null,
): Promise<[string, string] | null> {
  try {
    const commune = await fetchCommuneByName(geoClient, communeName, departementCode ?? undefined)
    if (commune?.centre?.coordinates) {
      const [lng, lat] = commune.centre.coordinates
      return [String(lat), String(lng)]
    }
    return null
  } catch {
    return null
  }
}

export async function syncInfrastructure(): Promise<void> {
  logger.info(JOB, 'Starting infrastructure sync (France Relance programmes)')

  const staticClient = createDataGouvStaticClient()
  const geoClient = createGeoClient()

  try {
    const response = await staticClient
      .get(FRANCE_RELANCE_API)
      .json<{ total_count: number; results: RelanceRecord[] }>()

    const records = response.results ?? []
    logger.info(JOB, `Fetched ${records.length} programmes from France Relance API`)

    const CHUNK = 200
    let upserted = 0
    let geocoded = 0

    for (let i = 0; i < records.length; i += CHUNK) {
      const chunk = records.slice(i, i + CHUNK)
      const seenIds = new Set<string>()

      // Geocode communes in parallel (up to 5 at a time to avoid rate limits)
      const geoResults = new Map<string, [string, string] | null>()
      const communesToGeocode = chunk
        .filter((r) => r.level_0 && r.level_0.length > 2)
        .map((r) => ({ name: r.level_0!, dept: r.code_departement }))
        .filter((c, idx, arr) => arr.findIndex((x) => x.name === c.name) === idx) // unique names
        .slice(0, 20) // limit geocoding per chunk to avoid slowdown

      for (let j = 0; j < communesToGeocode.length; j += 5) {
        const batch = communesToGeocode.slice(j, j + 5)
        const results = await Promise.all(
          batch.map((c) => geocodeCommune(geoClient, c.name, c.dept)),
        )
        batch.forEach((c, k) => {
          geoResults.set(c.name, results[k] ?? null)
        })
      }

      const values = chunk
        .filter((r) => r.mesure && r.code_region)
        .map((r) => {
          const id = `fr-relance-${r.volet}-${r.mesure}-${r.code_region}`
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .slice(0, 100)

          if (seenIds.has(id)) return null
          seenIds.add(id)

          const geoCoords: [string, string] | null =
          r.level_0 ? (geoResults.get(r.level_0) ?? null) : null
          if (geoCoords) geocoded++

          return {
            id,
            name: r.mesure.slice(0, 500),
            type: inferTypeFromVolet(r.volet),
            status: 'completed' as const,
            description: r.ministeres
              ? `Programme France Relance — Volet ${r.volet} — ${r.ministeres}`
              : `Programme France Relance — Volet ${r.volet}`,
            region: r.code_region,
            department: r.code_departement?.slice(0, 100) ?? null,
            commune: r.level_0?.slice(0, 100) ?? null,
            lat: geoCoords ? geoCoords[0] : null,
            lng: geoCoords ? geoCoords[1] : null,
            budgetAllocated: r.max_val != null ? String(r.max_val) : null,
            budgetSpent: null,
            startDate: '2020-09-03',
            endDate: '2022-12-31',
            sourceId: '6136ae10bcd29835412bd965',
            sourceName: JOB,
            rawData: r as unknown as Record<string, unknown>,
            syncedAt: new Date(),
          }
        })
        .filter((v): v is NonNullable<typeof v> => v !== null)

      if (values.length === 0) continue

      await db
        .insert(infrastructureProjects)
        .values(values)
        .onConflictDoUpdate({
          target: infrastructureProjects.id,
          set: {
            budgetAllocated: sql`excluded.budget_allocated`,
            description: sql`excluded.description`,
            department: sql`excluded.department`,
            lat: sql`excluded.lat`,
            lng: sql`excluded.lng`,
            rawData: sql`excluded.raw_data`,
            syncedAt: sql`excluded.synced_at`,
          },
        })

      upserted += values.length
    }

    logger.info(
      JOB,
      `Infrastructure sync complete — ${upserted} programmes upserted, ${geocoded} geocoded`,
    )
  } catch (err) {
    logger.error(JOB, 'Infrastructure sync failed', err instanceof Error ? err.message : String(err))
    throw err
  }
}
