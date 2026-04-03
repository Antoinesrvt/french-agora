import { fetchAllDeclarations, createHatvpClient } from '@agora/connector-hatvp'
import { db, hatvpDeclarations } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-hatvp'

export async function syncHatvp(): Promise<void> {
  logger.info(JOB, 'Starting HATVP declarations sync')

  const hatvpClient = createHatvpClient()
  const declarations = await fetchAllDeclarations(hatvpClient)
  logger.info(JOB, `Fetched ${declarations.length} declarations from HATVP (with interests enrichment)`)

  let upserted = 0
  let skipped = 0
  for (const decl of declarations) {
    try {
      await db
        .insert(hatvpDeclarations)
        .values({
          id: decl.id,
          firstName: decl.firstName,
          lastName: decl.lastName,
          position: decl.position,
          mandateStart: decl.mandateStart,
          mandateEnd: decl.mandateEnd,
          patrimoineEstimate: decl.patrimoineEstimate,
          interests: decl.interests,
          // Only set deputyId if deputies have already been synced; null otherwise
          deputyId: decl.deputyId,
          declarationType: decl.declarationType,
          declaredAt: decl.declaredAt ? new Date(decl.declaredAt) : null,
          rawData: decl.rawData,
          syncedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: hatvpDeclarations.id,
          set: {
            deputyId: sql`excluded.deputy_id`,
            patrimoineEstimate: sql`excluded.patrimoine_estimate`,
            interests: sql`excluded.interests`,
            rawData: sql`excluded.raw_data`,
            syncedAt: sql`excluded.synced_at`,
          },
        })
      upserted++
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('foreign key')) {
        // Deputy not yet synced — retry without deputyId
        try {
          await db
            .insert(hatvpDeclarations)
            .values({
              id: decl.id,
              firstName: decl.firstName,
              lastName: decl.lastName,
              position: decl.position,
              mandateStart: decl.mandateStart,
              mandateEnd: decl.mandateEnd,
              patrimoineEstimate: decl.patrimoineEstimate,
              interests: decl.interests,
              deputyId: null,
              declarationType: decl.declarationType,
              declaredAt: decl.declaredAt ? new Date(decl.declaredAt) : null,
              rawData: decl.rawData,
              syncedAt: new Date(),
            })
            .onConflictDoNothing()
          upserted++
        } catch {
          skipped++
        }
      } else {
        skipped++
      }
    }
  }

  logger.info(JOB, `Upserted ${upserted} declarations`)
}
