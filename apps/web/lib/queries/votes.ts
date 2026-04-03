import { db, scrutins, deputyVotes, deputies, parliamentaryGroups } from '@agora/db'
import { eq, desc, sql, count, ilike } from 'drizzle-orm'

export type ScrutinSummary = Awaited<ReturnType<typeof getScrutins>>[number]
export type ScrutinDetail = Awaited<ReturnType<typeof getScrutinById>>
export type GroupVoteBreakdown = Awaited<ReturnType<typeof getScrutinByGroup>>

export async function getScrutins(limit = 50) {
  return db
    .select()
    .from(scrutins)
    .orderBy(desc(scrutins.date))
    .limit(limit)
}

export async function getLatestScrutin() {
  const result = await db
    .select()
    .from(scrutins)
    .orderBy(desc(scrutins.date))
    .limit(1)
  return result[0] ?? null
}

export async function getScrutinById(id: string) {
  const result = await db.select().from(scrutins).where(eq(scrutins.id, id)).limit(1)
  return result[0] ?? null
}

/** Returns vote breakdown per parliamentary group for a given scrutin */
export async function getScrutinByGroup(scrutinId: string) {
  return db
    .select({
      groupId: parliamentaryGroups.id,
      groupName: parliamentaryGroups.name,
      groupShortName: parliamentaryGroups.shortName,
      groupColor: parliamentaryGroups.color,
      for: sql<number>`COUNT(*) FILTER (WHERE ${deputyVotes.position} = 'for')`,
      against: sql<number>`COUNT(*) FILTER (WHERE ${deputyVotes.position} = 'against')`,
      abstention: sql<number>`COUNT(*) FILTER (WHERE ${deputyVotes.position} = 'abstention')`,
      missing: sql<number>`COUNT(*) FILTER (WHERE ${deputyVotes.position} = 'missing')`,
      total: count(),
    })
    .from(deputyVotes)
    .innerJoin(deputies, eq(deputyVotes.deputyId, deputies.id))
    .innerJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(eq(deputyVotes.scrutinId, scrutinId))
    .groupBy(
      parliamentaryGroups.id,
      parliamentaryGroups.name,
      parliamentaryGroups.shortName,
      parliamentaryGroups.color,
    )
    .orderBy(desc(count()))
}

/** Returns all individual votes for a scrutin — for hémicycle coloring */
export async function getScrutinDeputyVotes(scrutinId: string) {
  return db
    .select({
      deputyId: deputyVotes.deputyId,
      position: deputyVotes.position,
      groupId: deputies.groupId,
      groupColor: parliamentaryGroups.color,
    })
    .from(deputyVotes)
    .innerJoin(deputies, eq(deputyVotes.deputyId, deputies.id))
    .leftJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(eq(deputyVotes.scrutinId, scrutinId))
}

/** Returns scrutins linked to a law (by lawId or title keyword match) */
export async function getScrutinsForLaw(lawId: string, lawTitle: string, limit = 10) {
  // First try exact lawId match
  const byId = await db
    .select({
      id: scrutins.id,
      date: scrutins.date,
      title: scrutins.title,
      result: scrutins.result,
      forCount: scrutins.forCount,
      againstCount: scrutins.againstCount,
      abstentionCount: scrutins.abstentionCount,
    })
    .from(scrutins)
    .where(eq(scrutins.lawId, lawId))
    .orderBy(desc(scrutins.date))
    .limit(limit)

  if (byId.length > 0) return byId

  // Fallback: match by significant words in title (first 40 chars)
  const keyword = lawTitle.slice(0, 40).replace(/[^a-zA-ZÀ-ÿ0-9 ]/g, '').trim()
  if (!keyword) return []

  return db
    .select({
      id: scrutins.id,
      date: scrutins.date,
      title: scrutins.title,
      result: scrutins.result,
      forCount: scrutins.forCount,
      againstCount: scrutins.againstCount,
      abstentionCount: scrutins.abstentionCount,
    })
    .from(scrutins)
    .where(ilike(scrutins.title, `%${keyword.slice(0, 30)}%`))
    .orderBy(desc(scrutins.date))
    .limit(limit)
}

/** Returns a deputy's recent vote history */
export async function getDeputyVoteHistory(deputyId: string, limit = 20) {
  return db
    .select({
      scrutinId: scrutins.id,
      date: scrutins.date,
      title: scrutins.title,
      result: scrutins.result,
      position: deputyVotes.position,
    })
    .from(deputyVotes)
    .innerJoin(scrutins, eq(deputyVotes.scrutinId, scrutins.id))
    .where(eq(deputyVotes.deputyId, deputyId))
    .orderBy(desc(scrutins.date))
    .limit(limit)
}

/** Party-to-party co-voting matrix for chord diagram */
export async function getPartyAllianceMatrix(lookbackDays = 180) {
  const since = new Date()
  since.setDate(since.getDate() - lookbackDays)

  return db.execute(sql`
    WITH party_votes AS (
      SELECT
        dv.scrutin_id,
        pg.id AS group_id,
        pg.short_name,
        pg.color,
        dv.position
      FROM deputy_votes dv
      JOIN deputies d ON d.id = dv.deputy_id
      JOIN parliamentary_groups pg ON pg.id = d.group_id
      JOIN scrutins s ON s.id = dv.scrutin_id
      WHERE s.date >= ${since.toISOString().slice(0, 10)}
        AND dv.position IN ('for', 'against')
    ),
    pair_votes AS (
      SELECT
        a.group_id AS group_a,
        a.short_name AS name_a,
        a.color AS color_a,
        b.group_id AS group_b,
        b.short_name AS name_b,
        b.color AS color_b,
        COUNT(*) AS co_votes
      FROM party_votes a
      JOIN party_votes b ON a.scrutin_id = b.scrutin_id
        AND a.group_id < b.group_id
        AND a.position = b.position
      GROUP BY a.group_id, a.short_name, a.color, b.group_id, b.short_name, b.color
    )
    SELECT * FROM pair_votes ORDER BY co_votes DESC
  `)
}
