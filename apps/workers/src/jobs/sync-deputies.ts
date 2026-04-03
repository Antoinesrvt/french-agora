import { createAnBulkClient, fetchDeputies } from '@agora/connector-an'
import { db, deputies } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'

const JOB = 'sync-deputies'

export async function syncDeputies(): Promise<void> {
  logger.info(JOB, 'Starting deputy sync')
  const client = createAnBulkClient()

  const normalized = await fetchDeputies(client)
  logger.info(JOB, `Fetched ${normalized.length} deputies from AN`)

  let upserted = 0
  for (const deputy of normalized) {
    await db
      .insert(deputies)
      .values({
        id: deputy.id,
        slug: `${deputy.firstName.toLowerCase()}-${deputy.lastName.toLowerCase()}-${deputy.id}`,
        firstName: deputy.firstName,
        lastName: deputy.lastName,
        groupId: deputy.groupId,
        constituencyCode: deputy.constituencyCode,
        constituencyLabel: deputy.constituencyLabel,
        department: deputy.department,
        region: deputy.region,
        photoUrl: deputy.photoUrl,
        birthDate: deputy.birthDate ?? undefined,
        legislature: deputy.legislature,
        isActive: true,
        rawData: deputy.rawData as unknown as Record<string, unknown>,
        syncedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: deputies.id,
        set: {
          firstName: sql`excluded.first_name`,
          lastName: sql`excluded.last_name`,
          groupId: sql`excluded.group_id`,
          constituencyCode: sql`excluded.constituency_code`,
          constituencyLabel: sql`excluded.constituency_label`,
          department: sql`excluded.department`,
          region: sql`excluded.region`,
          photoUrl: sql`excluded.photo_url`,
          birthDate: sql`excluded.birth_date`,
          rawData: sql`excluded.raw_data`,
          syncedAt: sql`excluded.synced_at`,
          updatedAt: sql`excluded.updated_at`,
        },
      })
    upserted++
  }

  // Mark deputies not in the new batch as inactive
  await db
    .update(deputies)
    .set({ isActive: false, updatedAt: new Date() })
    .where(
      sql`id NOT IN (${sql.join(normalized.map((d) => sql`${d.id}`), sql`, `)}) AND is_active = true`,
    )

  logger.info(JOB, `Upserted ${upserted} deputies`)
}
