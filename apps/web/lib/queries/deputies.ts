import { db, deputies, parliamentaryGroups, deputyVotes, scrutins } from '@agora/db'
import { eq, desc, and, sql, count, ilike } from 'drizzle-orm'

export type DeputyWithGroup = Awaited<ReturnType<typeof getDeputies>>[number]
export type DeputyProfile = Awaited<ReturnType<typeof getDeputyById>>

export async function getDeputies(
  options: {
    groupId?: string
    groupSlug?: string
    isActive?: boolean
    search?: string
    constituencyCode?: string
    limit?: number
    offset?: number
  } = {},
) {
  const where = and(
    options.isActive !== undefined ? eq(deputies.isActive, options.isActive) : undefined,
    options.groupId ? eq(deputies.groupId, options.groupId) : undefined,
    options.groupSlug ? eq(parliamentaryGroups.slug, options.groupSlug) : undefined,
    options.constituencyCode ? eq(deputies.constituencyCode, options.constituencyCode) : undefined,
    options.search
      ? ilike(sql`(${deputies.firstName} || ' ' || ${deputies.lastName})`, `%${options.search}%`)
      : undefined,
  )

  return db
    .select({
      id: deputies.id,
      slug: deputies.slug,
      firstName: deputies.firstName,
      lastName: deputies.lastName,
      groupId: deputies.groupId,
      groupName: parliamentaryGroups.name,
      groupShortName: parliamentaryGroups.shortName,
      groupColor: parliamentaryGroups.color,
      constituencyCode: deputies.constituencyCode,
      constituencyLabel: deputies.constituencyLabel,
      department: deputies.department,
      region: deputies.region,
      photoUrl: deputies.photoUrl,
      isActive: deputies.isActive,
    })
    .from(deputies)
    .leftJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(where)
    .orderBy(deputies.lastName)
    .limit(options.limit ?? 2000)
    .offset(options.offset ?? 0)
}

export async function getDeputyCount(
  options: {
    groupId?: string
    groupSlug?: string
    isActive?: boolean
    search?: string
  } = {},
): Promise<number> {
  const where = and(
    options.isActive !== undefined ? eq(deputies.isActive, options.isActive) : undefined,
    options.groupId ? eq(deputies.groupId, options.groupId) : undefined,
    options.groupSlug ? eq(parliamentaryGroups.slug, options.groupSlug) : undefined,
    options.search
      ? ilike(sql`(${deputies.firstName} || ' ' || ${deputies.lastName})`, `%${options.search}%`)
      : undefined,
  )

  const result = await db
    .select({ count: count() })
    .from(deputies)
    .leftJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(where)

  return result[0]?.count ?? 0
}

export async function getDeputyById(id: string) {
  const result = await db
    .select({
      id: deputies.id,
      slug: deputies.slug,
      firstName: deputies.firstName,
      lastName: deputies.lastName,
      groupId: deputies.groupId,
      groupName: parliamentaryGroups.name,
      groupShortName: parliamentaryGroups.shortName,
      groupColor: parliamentaryGroups.color,
      constituencyCode: deputies.constituencyCode,
      constituencyLabel: deputies.constituencyLabel,
      department: deputies.department,
      region: deputies.region,
      photoUrl: deputies.photoUrl,
      birthDate: deputies.birthDate,
      isActive: deputies.isActive,
      legislature: deputies.legislature,
      updatedAt: deputies.updatedAt,
    })
    .from(deputies)
    .leftJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(eq(deputies.id, id))
    .limit(1)

  return result[0] ?? null
}

export async function getDeputyPresenceRate(deputyId: string): Promise<number | null> {
  const total = await db.select({ count: count() }).from(scrutins)
  const present = await db
    .select({ count: count() })
    .from(deputyVotes)
    .where(and(eq(deputyVotes.deputyId, deputyId), sql`position != 'missing'`))

  const totalCount = total[0]?.count ?? 0
  const presentCount = present[0]?.count ?? 0
  return totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : null
}

export async function getGroupStats() {
  const rows = await db
    .select({
      id: parliamentaryGroups.id,
      slug: parliamentaryGroups.slug,
      name: parliamentaryGroups.name,
      shortName: parliamentaryGroups.shortName,
      color: parliamentaryGroups.color,
      isActive: parliamentaryGroups.isActive,
      deputyCount: count(deputies.id),
    })
    .from(parliamentaryGroups)
    .leftJoin(deputies, and(eq(deputies.groupId, parliamentaryGroups.id), eq(deputies.isActive, true)))
    .where(eq(parliamentaryGroups.isActive, true))
    .groupBy(
      parliamentaryGroups.id,
      parliamentaryGroups.slug,
      parliamentaryGroups.name,
      parliamentaryGroups.shortName,
      parliamentaryGroups.color,
      parliamentaryGroups.isActive,
    )
    .orderBy(desc(count(deputies.id)))

  return rows
}
