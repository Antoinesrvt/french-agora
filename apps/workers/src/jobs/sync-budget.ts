import {
  createDataGouvClient,
  createDataGouvStaticClient,
  getBudgetResourceUrl,
  fetchBudget,
} from '@agora/connector-data-gouv'
import { db, budgetLines } from '@agora/db'
import { eq } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-budget'

// Sync current year and previous year
const YEARS = [new Date().getFullYear(), new Date().getFullYear() - 1]

export async function syncBudget(): Promise<void> {
  logger.info(JOB, 'Starting budget sync', { years: YEARS })

  const apiClient = createDataGouvClient()
  const staticClient = createDataGouvStaticClient()

  for (const year of YEARS) {
    try {
      logger.info(JOB, `Fetching budget resource URL for ${year}`)
      const url = await getBudgetResourceUrl(apiClient, 'plf', year)
      logger.info(JOB, `Downloading budget data for ${year}`)

      const rows = await fetchBudget(staticClient, url)
      logger.info(JOB, `Fetched ${rows.length} budget lines for ${year}`)

      // Delete existing rows for this year before re-inserting (no natural unique key)
      await db.delete(budgetLines).where(eq(budgetLines.year, year))

      // Batch insert in chunks of 500
      const CHUNK = 500
      let inserted = 0
      for (let i = 0; i < rows.length; i += CHUNK) {
        const chunk = rows.slice(i, i + CHUNK)
        await db.insert(budgetLines).values(
          chunk.map((row) => ({
            year: row.exercice,
            ministry: row.libelle_ministere,
            ministryCode: row.ministere,
            mission: row.libelle_mission,
            missionCode: row.mission,
            program: row.libelle_programme,
            programCode: row.programme,
            action: row.libelle_action ?? null,
            actionCode: row.action ?? null,
            allocatedAe: Math.round(row.autorisation_engagement ?? 0),
            allocatedCp: Math.round(row.credit_de_paiement ?? 0),
            executedAe: null,
            executedCp: null,
            rawData: row as unknown as Record<string, unknown>,
            syncedAt: new Date(),
          })),
        )
        inserted += chunk.length
      }

      logger.info(JOB, `Inserted ${inserted} budget lines for ${year}`)
    } catch (err) {
      logger.error(
        JOB,
        `Failed to sync budget for ${year}`,
        err instanceof Error ? err.message : String(err),
      )
    }
  }

  logger.info(JOB, 'Budget sync complete')
}
