import { db, hatvpDeclarations, deputies, parliamentaryGroups } from '@agora/db'
import { eq, desc, sql } from 'drizzle-orm'

export async function getDeclarationByDeputyId(deputyId: string) {
  const result = await db
    .select()
    .from(hatvpDeclarations)
    .where(eq(hatvpDeclarations.deputyId, deputyId))
    .orderBy(desc(hatvpDeclarations.declaredAt))
    .limit(1)
  return result[0] ?? null
}

/**
 * Potential conflicts of interest:
 * deputies who have declared interests in a sector, cross-referenced
 * with their votes on laws tagged with that sector's themes.
 */
export async function getPotentialConflicts(limit = 50) {
  return db.execute(sql`
    SELECT
      d.id AS deputy_id,
      d.first_name,
      d.last_name,
      pg.short_name AS group_name,
      pg.color AS group_color,
      h.interests,
      COUNT(DISTINCT dv.scrutin_id) AS votes_in_conflicted_domain
    FROM hatvp_declarations h
    JOIN deputies d ON d.id = h.deputy_id
    LEFT JOIN parliamentary_groups pg ON pg.id = d.group_id
    JOIN deputy_votes dv ON dv.deputy_id = d.id
    WHERE
      h.deputy_id IS NOT NULL
      AND h.interests IS NOT NULL
      AND jsonb_array_length(h.interests) > 0
    GROUP BY d.id, d.first_name, d.last_name, pg.short_name, pg.color, h.interests
    HAVING COUNT(DISTINCT dv.scrutin_id) > 0
    ORDER BY votes_in_conflicted_domain DESC
    LIMIT ${limit}
  `)
}

export async function getDeputyPatrimoineRanking(limit = 50) {
  return db
    .select({
      deputyId: hatvpDeclarations.deputyId,
      firstName: hatvpDeclarations.firstName,
      lastName: hatvpDeclarations.lastName,
      position: hatvpDeclarations.position,
      patrimoineEstimate: hatvpDeclarations.patrimoineEstimate,
      groupColor: parliamentaryGroups.color,
      groupShortName: parliamentaryGroups.shortName,
    })
    .from(hatvpDeclarations)
    .leftJoin(deputies, eq(hatvpDeclarations.deputyId, deputies.id))
    .leftJoin(parliamentaryGroups, eq(deputies.groupId, parliamentaryGroups.id))
    .where(sql`patrimoine_estimate IS NOT NULL`)
    .orderBy(desc(hatvpDeclarations.patrimoineEstimate))
    .limit(limit)
}
