/**
 * Sync infrastructure investment projects from the DGCL DETR/DSIL dataset.
 *
 * Source: "Projets financés par les dotations de soutien à l'investissement
 *   des collectivités territoriales" — data.gouv.fr
 * URL: https://www.data.gouv.fr/datasets/projets-finances-par-les-dotations-de-soutien-a-linvestissement-des-collectivites-territoriales
 *
 * Covers: DETR (Dotation d'Équipement des Territoires Ruraux),
 *         DSIL (Dotation de Soutien à l'Investissement Local),
 *         DPV  (Dotation Politique de la Ville),
 *         DSID (Dotation de Soutien à l'Investissement des Départements)
 * Granularity: commune-level, ~22,000 projects/year, 2018–2024
 * Amounts: subvention_accordee (state grant) + cout_total_previsionnel (total cost)
 */

import { db, infrastructureProjects } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-infrastructure-dgcl'

/** data.gouv.fr API to resolve the latest resource files for the DGCL dataset */
const DATASET_API =
  'https://www.data.gouv.fr/api/1/datasets/projets-finances-par-les-dotations-de-soutien-a-linvestissement-des-collectivites-territoriales/'

interface DataGouvResource {
  id: string
  title: string
  url: string
  format: string
  created_at: string
}

interface DataGouvDataset {
  resources: DataGouvResource[]
}

/**
 * Column names vary across years — map possible variants to canonical names.
 */
function getField(row: Record<string, string>, ...candidates: string[]): string {
  for (const c of candidates) {
    const val = row[c] ?? row[c.toLowerCase()] ?? row[c.toUpperCase()]
    if (val !== undefined && val !== '') return val.trim()
  }
  return ''
}

/**
 * Map DETR/DSIL programme to our infrastructure type enum.
 * DETR / DSIL → mostly roads, schools, public buildings → 'other'
 * DPV (Politique de la Ville) → housing/social → 'housing'
 */
function inferType(programme: string): string {
  const p = programme.toUpperCase()
  if (p.includes('DPV') || p.includes('VILLE')) return 'housing'
  if (p.includes('ENERGIE') || p.includes('RENOV')) return 'energy'
  return 'other'
}

/**
 * Parse a French-formatted number string (e.g. "1 234 567,89" or "1234567.89").
 */
function parseFrenchNumber(s: string): number | null {
  if (!s) return null
  const cleaned = s.replace(/\s/g, '').replace(',', '.')
  const n = parseFloat(cleaned)
  return isNaN(n) ? null : n
}

/** Fetch the list of CSV resources for the DGCL dataset from data.gouv.fr */
async function fetchResourceUrls(): Promise<string[]> {
  const res = await fetch(DATASET_API, {
    headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
  })
  if (!res.ok) throw new Error(`data.gouv.fr API returned ${res.status}`)
  const dataset = (await res.json()) as DataGouvDataset

  // Filter CSV resources, prefer recent years, sort by created_at desc
  return dataset.resources
    .filter((r) => r.format === 'csv' || r.url.endsWith('.csv'))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3) // last 3 years
    .map((r) => r.url)
}

/** Download and parse a CSV file into rows */
async function fetchCsv(url: string): Promise<Record<string, string>[]> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
  })
  if (!res.ok) throw new Error(`CSV fetch failed (${res.status}): ${url}`)
  const text = await res.text()
  const lines = text.split('\n').filter((l) => l.trim())
  if (lines.length < 2) return []

  // Detect delimiter (;, or ,)
  const firstLine = lines[0] ?? ''
  const delimiter = firstLine.includes(';') ? ';' : ','

  const headers = firstLine.split(delimiter).map((h) => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map((line) => {
    const values = line.split(delimiter).map((v) => v.trim().replace(/^"|"$/g, ''))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}

export async function syncInfrastructureDgcl(): Promise<void> {
  logger.info(JOB, 'Starting DGCL DETR/DSIL infrastructure sync')

  let resourceUrls: string[]
  try {
    resourceUrls = await fetchResourceUrls()
    logger.info(JOB, `Found ${resourceUrls.length} CSV resources`)
  } catch (err) {
    logger.error(JOB, 'Failed to fetch dataset metadata', err instanceof Error ? err.message : String(err))
    throw err
  }

  let totalUpserted = 0

  for (const url of resourceUrls) {
    logger.info(JOB, `Processing: ${url}`)

    let rows: Record<string, string>[]
    try {
      rows = await fetchCsv(url)
    } catch (err) {
      logger.error(JOB, `Failed to fetch CSV`, err instanceof Error ? err.message : String(err))
      continue
    }

    logger.info(JOB, `Parsed ${rows.length} rows`)

    const CHUNK = 200
    for (let i = 0; i < rows.length; i += CHUNK) {
      const chunk = rows.slice(i, i + CHUNK)
      const seenIds = new Set<string>()

      const values = chunk
        .map((row) => {
          const programme = getField(row, 'programme', 'Programme', 'PROGRAMME', 'dotation', 'Dotation')
          const commune = getField(row, 'commune', 'Commune', 'libelle_commune', 'nom_commune')
          const dept = getField(row, 'departement', 'Departement', 'code_departement', 'departement_code', 'dep')
          const region = getField(row, 'region', 'Region', 'libelle_region', 'region_code')
          const siren = getField(row, 'siren_beneficiaire', 'siren', 'SIREN', 'siren_beneficiary')
          const beneficiary = getField(row, 'beneficiaire', 'Beneficiaire', 'nom_beneficiaire', 'raison_sociale')
          const projectName = getField(row, 'libelle_projet', 'nom_projet', 'objet_projet', 'intitule_projet', 'projet', 'libelle')
          const year = getField(row, 'annee', 'Annee', 'year', 'annee_decision', 'annee_subvention')
          const subvention = parseFrenchNumber(getField(row, 'subvention_accordee', 'montant_subvention', 'montant_aide', 'subvention', 'montant_accorde'))
          const coutTotal = parseFrenchNumber(getField(row, 'cout_total_previsionnel', 'cout_total', 'montant_total', 'cout_projet'))

          if (!projectName || !commune) return null

          const id = `dgcl-${programme}-${dept}-${siren || commune}-${projectName}`
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .slice(0, 100)

          if (seenIds.has(id)) return null
          seenIds.add(id)

          const yearNum = parseInt(year, 10)
          const isCompleted = !isNaN(yearNum) && yearNum < 2024
          const startDate = !isNaN(yearNum) ? `${yearNum}-01-01` : null

          return {
            id,
            name: projectName.slice(0, 500),
            type: inferType(programme),
            status: (isCompleted ? 'completed' : 'in_progress') as 'completed' | 'in_progress',
            description: [
              programme ? `Dotation : ${programme}` : null,
              beneficiary ? `Bénéficiaire : ${beneficiary}` : null,
              coutTotal ? `Coût total : ${coutTotal.toLocaleString('fr-FR')} €` : null,
            ]
              .filter(Boolean)
              .join(' — '),
            region: region.slice(0, 100) || null,
            department: dept.slice(0, 100) || null,
            commune: commune.slice(0, 100),
            lat: null,
            lng: null,
            budgetAllocated: subvention != null ? String(subvention) : null,
            budgetSpent: null,
            startDate: startDate,
            endDate: null,
            sourceId: 'dgcl-detr-dsil',
            sourceName: JOB,
            rawData: row as unknown as Record<string, unknown>,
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
            status: sql`excluded.status`,
            department: sql`excluded.department`,
            rawData: sql`excluded.raw_data`,
            syncedAt: sql`excluded.synced_at`,
          },
        })

      totalUpserted += values.length
    }
  }

  logger.info(JOB, `DGCL sync complete — ${totalUpserted} projects upserted`)
}
