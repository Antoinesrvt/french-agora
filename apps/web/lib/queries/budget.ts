import { db, budgetLines, infrastructureProjects, procurementContracts } from '@agora/db'
import { eq, sql, desc } from 'drizzle-orm'

export async function getBudgetByMinistry(year: number) {
  return db
    .select({
      ministry: budgetLines.ministry,
      ministryCode: budgetLines.ministryCode,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
      allocatedAe: sql<number>`SUM(allocated_ae)`,
      executedAe: sql<number>`SUM(executed_ae)`,
    })
    .from(budgetLines)
    .where(eq(budgetLines.year, year))
    .groupBy(budgetLines.ministry, budgetLines.ministryCode)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
}

export async function getBudgetByProgram(year: number, ministryCode: string) {
  return db
    .select({
      program: budgetLines.program,
      programCode: budgetLines.programCode,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
    })
    .from(budgetLines)
    .where(sql`year = ${year} AND ministry_code = ${ministryCode}`)
    .groupBy(budgetLines.program, budgetLines.programCode)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
}

export async function getAvailableBudgetYears() {
  const result = await db
    .selectDistinct({ year: budgetLines.year })
    .from(budgetLines)
    .orderBy(desc(budgetLines.year))
  return result.map((r) => r.year)
}

/** Alias matching the task spec name */
export const getBudgetYears = getAvailableBudgetYears

/** Returns ministry totals for N years — used for year-over-year comparison */
export async function getBudgetYearComparison(years: number[]) {
  return db
    .select({
      year: budgetLines.year,
      ministry: budgetLines.ministry,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
      executedCp: sql<number>`SUM(executed_cp)`,
    })
    .from(budgetLines)
    .where(sql`year IN (${sql.join(years.map(y => sql`${y}`), sql`, `)})`)
    .groupBy(budgetLines.year, budgetLines.ministry)
    .orderBy(budgetLines.year, desc(sql<number>`SUM(allocated_cp)`))
}

/** Returns programs for a given ministry ordered by allocatedCp desc */
export async function getBudgetByMinistryAndProgram(year: number, ministry: string) {
  return db
    .select({
      program: budgetLines.program,
      programCode: budgetLines.programCode,
      mission: budgetLines.mission,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
    })
    .from(budgetLines)
    .where(sql`year = ${year} AND ministry = ${ministry}`)
    .groupBy(budgetLines.program, budgetLines.programCode, budgetLines.mission)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
}

/** Returns top N ministries by allocatedCp for a given year */
export async function getBudgetTopMinistries(year: number, limit = 8) {
  return db
    .select({
      ministry: budgetLines.ministry,
      ministryCode: budgetLines.ministryCode,
      allocatedCp: sql<number>`SUM(allocated_cp)`,
    })
    .from(budgetLines)
    .where(eq(budgetLines.year, year))
    .groupBy(budgetLines.ministry, budgetLines.ministryCode)
    .orderBy(desc(sql<number>`SUM(allocated_cp)`))
    .limit(limit)
}

// ---------------------------------------------------------------------------
// Sankey data
// ---------------------------------------------------------------------------

export interface SankeyNode { id: string }
export interface SankeyLink { source: string; target: string; value: number }
export interface BudgetSankeyData {
  nodes: SankeyNode[]
  links: SankeyLink[]
}

const MINISTRY_DOMAIN_MAP: Record<string, string[]> = {
  'écologie': ['Écologie & Énergie'],
  'transition': ['Écologie & Énergie'],
  'logement': ['Logement'],
  'numérique': ['Numérique'],
  'transport': ['Transports & Mobilité'],
  'enseignement': ['Enseignement'],
  'sécurité': ['Sécurité'],
  'économie': ['Compétitivité', 'Numérique'],
  'agriculture': ['Agriculture'],
  'santé': ['Santé & Social'],
  'cohésion': ['Cohésion sociale'],
}

const INFRA_TYPE_DOMAIN: Record<string, string> = {
  energy: 'Écologie & Énergie',
  digital: 'Numérique',
  housing: 'Logement',
  rail: 'Transports & Mobilité',
  road: 'Transports & Mobilité',
  water: 'Écologie & Énergie',
  other: 'Compétitivité',
}

const CPV_DOMAIN: Record<string, string> = {
  '45': 'Marchés travaux',
  '72': 'Marchés numériques',
  '71': 'Marchés ingénierie',
  '50': 'Marchés maintenance',
  '79': 'Marchés services',
}

function matchMinistryToDomains(ministryName: string): string[] {
  const lower = ministryName.toLowerCase()
  for (const [keyword, domains] of Object.entries(MINISTRY_DOMAIN_MAP)) {
    if (lower.includes(keyword)) return domains
  }
  return []
}

export async function getBudgetSankeyData(year: number): Promise<BudgetSankeyData> {
  // 1. Top 8 ministries
  const topMinistries = await getBudgetTopMinistries(year, 8)

  // 2. Infrastructure totals by type
  const infraByType = await db
    .select({
      type: infrastructureProjects.type,
      totalBudget: sql<number>`COALESCE(SUM(budget_allocated), 0)`,
    })
    .from(infrastructureProjects)
    .groupBy(infrastructureProjects.type)

  // 3. Procurement totals by CPV prefix
  const procurementByCpv = await db
    .select({
      cpv: procurementContracts.cpv,
      totalAmount: sql<number>`COALESCE(SUM(amount), 0)`,
    })
    .from(procurementContracts)
    .groupBy(procurementContracts.cpv)

  // Aggregate infra by domain
  const infraDomainTotals = new Map<string, number>()
  for (const row of infraByType) {
    const domain = INFRA_TYPE_DOMAIN[row.type] ?? 'Compétitivité'
    infraDomainTotals.set(domain, (infraDomainTotals.get(domain) ?? 0) + Number(row.totalBudget))
  }

  // Aggregate procurement by CPV domain channel
  const procDomainTotals = new Map<string, number>()
  for (const row of procurementByCpv) {
    const prefix = (row.cpv ?? '').slice(0, 2)
    const channel = CPV_DOMAIN[prefix] ?? 'Marchés divers'
    procDomainTotals.set(channel, (procDomainTotals.get(channel) ?? 0) + Number(row.totalAmount))
  }

  // Build node sets
  const ministryNodes = topMinistries.map((m) => m.ministry)
  const domainNodeSet = new Set<string>()
  const channelNodeSet = new Set<string>()

  // Ministry → Domain links
  const ministryDomainLinks: SankeyLink[] = []
  for (const m of topMinistries) {
    const domains = matchMinistryToDomains(m.ministry)
    if (domains.length === 0) continue
    const valuePerDomain = Number(m.allocatedCp ?? 0) / 1_000_000 / domains.length
    if (valuePerDomain <= 0) continue
    for (const domain of domains) {
      domainNodeSet.add(domain)
      ministryDomainLinks.push({ source: m.ministry, target: domain, value: Math.round(valuePerDomain) })
    }
  }

  // Domain → Channel links (infra)
  const domainChannelLinks: SankeyLink[] = []
  for (const [domain, amount] of infraDomainTotals) {
    if (!domainNodeSet.has(domain)) continue
    const value = Math.round(amount / 1_000_000)
    if (value <= 0) continue
    channelNodeSet.add('France Relance (Infra)')
    domainChannelLinks.push({ source: domain, target: 'France Relance (Infra)', value })
  }

  // Domain → Channel links (procurement)
  for (const [channel, amount] of procDomainTotals) {
    const value = Math.round(amount / 1_000_000)
    if (value <= 0) continue
    // Link to all domains proportionally — pick first domain that is in domainNodeSet
    // For simplicity, attach procurement channels to Compétitivité if present, else first available domain
    const targetDomain = domainNodeSet.has('Compétitivité')
      ? 'Compétitivité'
      : [...domainNodeSet][0]
    if (!targetDomain) continue
    channelNodeSet.add(channel)
    domainChannelLinks.push({ source: targetDomain, target: channel, value })
  }

  // Deduplicate: merge links with same source/target
  const linkMap = new Map<string, number>()
  for (const link of [...ministryDomainLinks, ...domainChannelLinks]) {
    const key = `${link.source}||${link.target}`
    linkMap.set(key, (linkMap.get(key) ?? 0) + link.value)
  }

  const finalLinks: SankeyLink[] = []
  for (const [key, value] of linkMap) {
    if (value <= 0) continue
    const parts = key.split('||')
    const source = parts[0]
    const target = parts[1]
    if (!source || !target) continue
    finalLinks.push({ source, target, value })
  }

  const allNodeIds = new Set<string>([
    ...ministryNodes,
    ...domainNodeSet,
    ...channelNodeSet,
  ])

  // Only keep nodes that appear in at least one link
  const linkedNodeIds = new Set<string>()
  for (const link of finalLinks) {
    linkedNodeIds.add(link.source)
    linkedNodeIds.add(link.target)
  }

  const nodes: SankeyNode[] = [...allNodeIds]
    .filter((id) => linkedNodeIds.has(id))
    .map((id) => ({ id }))

  return { nodes, links: finalLinks }
}
