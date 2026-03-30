import { createAnBulkClient, fetchScrutins } from '@agora/connector-an'
import { db, scrutins, deputyVotes, deputies } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-votes'
const CHUNK_SIZE = 500

export async function syncVotes(): Promise<void> {
  logger.info(JOB, 'Starting vote sync')
  const client = createAnBulkClient()

  // Build a set of known deputy IDs to avoid FK violations
  const allDeputies = await db.select({ id: deputies.id }).from(deputies)
  const knownDeputyIds = new Set(allDeputies.map((d) => d.id))
  logger.info(JOB, `Loaded ${knownDeputyIds.size} known deputy IDs`)

  const normalized = await fetchScrutins(client)
  logger.info(JOB, `Fetched ${normalized.length} scrutins from AN`)

  let upsertedScrutins = 0
  let upsertedVotes = 0
  let skippedVotes = 0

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

    // Filter to only known deputies to avoid FK violations
    const validVotes = scrutin.deputyVotes.filter((v) => knownDeputyIds.has(v.deputyId))
    skippedVotes += scrutin.deputyVotes.length - validVotes.length

    if (validVotes.length > 0) {
      // Insert in chunks to avoid parameter limits
      for (let i = 0; i < validVotes.length; i += CHUNK_SIZE) {
        const chunk = validVotes.slice(i, i + CHUNK_SIZE)
        await db
          .insert(deputyVotes)
          .values(
            chunk.map((v) => ({
              scrutinId: scrutin.id,
              deputyId: v.deputyId,
              position: v.position,
            })),
          )
          .onConflictDoNothing()
        upsertedVotes += chunk.length
      }
    }
  }

  if (skippedVotes > 0) {
    logger.info(JOB, `Skipped ${skippedVotes} votes for unknown deputies (run sync-deputies first)`)
  }
  logger.info(JOB, `Upserted ${upsertedScrutins} scrutins, ${upsertedVotes} deputy votes`)
}
