import { createAnBulkClient, fetchDossiers } from '@agora/connector-an'
import { db, laws, lawStages } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-laws'

export async function syncLaws(): Promise<void> {
  logger.info(JOB, 'Starting law sync')
  const client = createAnBulkClient()

  const dossiers = await fetchDossiers(client)
  logger.info(JOB, `Fetched ${dossiers.length} dossiers from AN`)

  let upsertedLaws = 0

  for (const dossier of dossiers) {
    const slug = dossier.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 250)
      .concat(`-${dossier.id}`)

    await db
      .insert(laws)
      .values({
        id: dossier.id,
        slug,
        title: dossier.title,
        status: dossier.status,
        originChamber: dossier.originChamber,
        depositedAt: dossier.depositedAt ? new Date(dossier.depositedAt) : null,
        legislature: dossier.legislature,
        rawData: dossier.rawData as unknown as Record<string, unknown>,
        syncedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: laws.id,
        set: {
          title: sql`excluded.title`,
          status: sql`excluded.status`,
          originChamber: sql`excluded.origin_chamber`,
          depositedAt: sql`excluded.deposited_at`,
          rawData: sql`excluded.raw_data`,
          syncedAt: sql`excluded.synced_at`,
          updatedAt: sql`excluded.updated_at`,
        },
      })

    // Upsert law stages
    if (dossier.stages.length > 0) {
      await db
        .insert(lawStages)
        .values(
          dossier.stages.map((stage) => ({
            lawId: dossier.id,
            stage: stage.code,
            chamber: stage.chamber,
            date: stage.date ? new Date(stage.date) : null,
            rawData: stage as unknown as Record<string, unknown>,
          })),
        )
        .onConflictDoNothing()
    }

    upsertedLaws++
  }

  logger.info(JOB, `Upserted ${upsertedLaws} laws`)
}
