import { createHatvpClient, fetchAllDeclarations } from '@agora/connector-hatvp'
import { db, hatvpDeclarations } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger.js'

const JOB = 'sync-hatvp'

export async function syncHatvp(): Promise<void> {
  logger.info(JOB, 'Starting HATVP declarations sync')
  const client = createHatvpClient()

  const declarations = await fetchAllDeclarations(client)
  logger.info(JOB, `Fetched ${declarations.length} declarations from HATVP`)

  let upserted = 0
  for (const decl of declarations) {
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
        declarationType: decl.declarationType,
        declaredAt: decl.declaredAt ? new Date(decl.declaredAt) : null,
        rawData: decl.rawData as Record<string, unknown>,
        syncedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: hatvpDeclarations.id,
        set: {
          patrimoineEstimate: sql`excluded.patrimoine_estimate`,
          interests: sql`excluded.interests`,
          rawData: sql`excluded.raw_data`,
          syncedAt: sql`excluded.synced_at`,
        },
      })
    upserted++
  }

  logger.info(JOB, `Upserted ${upserted} declarations`)
}
