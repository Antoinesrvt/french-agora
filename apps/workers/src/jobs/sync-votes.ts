import { createAnBulkClient, fetchScrutins } from '@agora/connector-an'
import { db, scrutins, deputyVotes } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-votes'

export async function syncVotes(): Promise<void> {
  logger.info(JOB, 'Starting vote sync')
  const client = createAnBulkClient()

  const normalized = await fetchScrutins(client)
  logger.info(JOB, `Fetched ${normalized.length} scrutins from AN`)

  let upsertedScrutins = 0
  let upsertedVotes = 0

  for (const scrutin of normalized) {
    // Upsert the scrutin
    await db
      .insert(scrutins)
      .values({
        id: scrutin.id,
        date: scrutin.date,
        title: scrutin.title,
        result: scrutin.result,
        forCount: scrutin.forCount,
        againstCount: scrutin.againstCount,
        abstentionCount: scrutin.abstentionCount,
        missingCount: scrutin.missingCount,
        rawData: scrutin.rawData as unknown as Record<string, unknown>,
        syncedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: scrutins.id,
        set: {
          result: sql`excluded.result`,
          forCount: sql`excluded.for_count`,
          againstCount: sql`excluded.against_count`,
          abstentionCount: sql`excluded.abstention_count`,
          missingCount: sql`excluded.missing_count`,
          rawData: sql`excluded.raw_data`,
          syncedAt: sql`excluded.synced_at`,
        },
      })
    upsertedScrutins++

    // Upsert individual deputy votes
    if (scrutin.deputyVotes.length > 0) {
      await db
        .insert(deputyVotes)
        .values(
          scrutin.deputyVotes.map((v) => ({
            scrutinId: scrutin.id,
            deputyId: v.deputyId,
            position: v.position,
          })),
        )
        .onConflictDoNothing()
      upsertedVotes += scrutin.deputyVotes.length
    }
  }

  logger.info(JOB, `Upserted ${upsertedScrutins} scrutins, ${upsertedVotes} deputy votes`)
}
