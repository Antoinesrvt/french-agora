import { createAnBulkClient, fetchGroups } from '@agora/connector-an'
import { db, parliamentaryGroups } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-groups'

export async function syncGroups(): Promise<void> {
  logger.info(JOB, 'Starting parliamentary groups sync')
  const client = createAnBulkClient()

  const groups = await fetchGroups(client)
  logger.info(JOB, `Fetched ${groups.length} parliamentary groups from AN`)

  for (const group of groups) {
    await db
      .insert(parliamentaryGroups)
      .values({
        id: group.id,
        slug: group.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: group.name,
        shortName: group.shortName,
        color: group.color,
        isActive: true,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: parliamentaryGroups.id,
        set: {
          name: sql`excluded.name`,
          shortName: sql`excluded.short_name`,
          color: sql`excluded.color`,
          isActive: sql`excluded.is_active`,
          updatedAt: sql`excluded.updated_at`,
        },
      })
  }

  logger.info(JOB, `Upserted ${groups.length} parliamentary groups`)
}
