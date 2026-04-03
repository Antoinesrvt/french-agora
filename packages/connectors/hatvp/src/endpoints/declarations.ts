import type { KyInstance } from 'ky'
import type { HatvpRawDeclaration, NormalizedHatvpDeclaration, NormalizedInterest } from '../types'

const HATVP_LIST_CSV_URL = 'https://www.hatvp.fr/livraison/opendata/liste.csv'

/**
 * Fetches HATVP declarations from the CSV bulk export, then enriches each
 * deputy declaration with full interests and patrimoine from the REST API.
 *
 * Phase 1 — CSV: builds a map of AN deputy IDs to declaration metadata.
 * Phase 2 — REST: calls the HATVP opendata API for each declaration to get
 *   interests (interets) and patrimoine estimate (patrimoineValeurBrute).
 *
 * API endpoint: GET /declarations?type=dia&idOrigine={idOrigine}
 * Returns paginated JSON matching HatvpRawDeclaration shape.
 */
export async function fetchAllDeclarations(client?: KyInstance): Promise<NormalizedHatvpDeclaration[]> {
  // ── Phase 1: CSV metadata ──────────────────────────────────────────────
  const response = await fetch(HATVP_LIST_CSV_URL)
  if (!response.ok) throw new Error(`HATVP CSV fetch failed: ${response.status}`)

  const text = await response.text()
  const lines = text.split('\n').filter((l) => l.trim())
  if (lines.length < 2) return []

  const headers = lines[0]!.split(';')
  const col = (name: string) => headers.indexOf(name)

  const iPrenom = col('prenom')
  const iNom = col('nom')
  const iTypeMandat = col('type_mandat')
  const iQualite = col('qualite')
  const iTypeDoc = col('type_document')
  const iDateDepot = col('date_depot')
  const iStatut = col('statut_publication')
  const iIdOrigine = col('id_origine')
  const iCivil = col('civilite')

  // Map: AN deputy numeric id → best declaration row per person
  const byDeputy = new Map<string, NormalizedHatvpDeclaration>()

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i]!.split(';')
    const typeMandat = row[iTypeMandat]?.trim()
    const statut = row[iStatut]?.trim()
    const typeDoc = row[iTypeDoc]?.trim()
    const idOrigine = row[iIdOrigine]?.trim()

    // Only process deputies with published declarations
    if (typeMandat !== 'depute') continue
    if (statut !== 'Livrée') continue
    if (!idOrigine) continue

    // Prefer "diam" (updated interests) > "dia" (initial interests) > others
    const existing = byDeputy.get(idOrigine)
    const isInterestDecl = typeDoc === 'dia' || typeDoc === 'diam'
    const existingIsInterest =
      existing?.declarationType === 'diam' || existing?.declarationType === 'dia'

    if (existing && existingIsInterest && typeDoc === 'dia') continue
    if (existing && existing.declarationType === 'diam' && typeDoc === 'diam') {
      const existingDate = existing.declaredAt ?? ''
      const newDate = row[iDateDepot]?.trim() ?? ''
      if (newDate <= existingDate) continue
    }

    const deputyId = `PA${idOrigine}`

    const declaration: NormalizedHatvpDeclaration = {
      id: `${idOrigine}-${typeDoc}-${row[iDateDepot]?.trim() ?? i}`,
      firstName: row[iPrenom]?.trim() ?? '',
      lastName: row[iNom]?.trim() ?? '',
      position: row[iQualite]?.trim() ?? null,
      mandateStart: null,
      mandateEnd: null,
      patrimoineEstimate: null,
      interests: [],
      declarationType: typeDoc ?? null,
      declaredAt: row[iDateDepot]?.trim() ?? null,
      deputyId,
      rawData: {
        civilite: row[iCivil]?.trim(),
        prenom: row[iPrenom]?.trim(),
        nom: row[iNom]?.trim(),
        type_mandat: typeMandat,
        qualite: row[iQualite]?.trim(),
        type_document: typeDoc,
        id_origine: idOrigine,
      },
    }

    if (isInterestDecl || !existing) {
      byDeputy.set(idOrigine, declaration)
    }
  }

  const declarations = Array.from(byDeputy.values())

  // ── Phase 2: enrich with interests/patrimoine via REST API ─────────────
  if (!client) return declarations

  // Only enrich interest declarations (dia/diam) — these have full data
  const toEnrich = declarations.filter(
    (d) => d.declarationType === 'dia' || d.declarationType === 'diam',
  )

  // Batch with a small concurrency limit to avoid hammering the API
  const CONCURRENCY = 5
  for (let i = 0; i < toEnrich.length; i += CONCURRENCY) {
    const batch = toEnrich.slice(i, i + CONCURRENCY)
    await Promise.all(
      batch.map(async (decl) => {
        try {
          const idOrigine = decl.rawData['id_origine'] as string
          if (!idOrigine) return

          // HATVP REST API: /declarations?idOrigine={id}&type={type}
          const apiResp = await client
            .get('declarations', {
              searchParams: {
                idOrigine,
                type: decl.declarationType ?? 'dia',
                perPage: 1,
              },
              timeout: 15_000,
            })
            .json<{ data?: HatvpRawDeclaration[] } | HatvpRawDeclaration[]>()

          // Support both paginated ({ data: [...] }) and direct array responses
          const items = Array.isArray(apiResp)
            ? apiResp
            : (apiResp as { data?: HatvpRawDeclaration[] }).data ?? []

          const apiDecl = items[0]
          if (!apiDecl) return

          // Enrich patrimoine
          if (apiDecl.patrimoineValeurBrute != null) {
            decl.patrimoineEstimate = apiDecl.patrimoineValeurBrute
          }

          // Enrich interests
          if (apiDecl.interets && apiDecl.interets.length > 0) {
            decl.interests = apiDecl.interets.map(
              (interet): NormalizedInterest => ({
                type: interet.typeInteret ?? 'unknown',
                label: interet.libelle ?? interet.denomination ?? interet.secteurActivite ?? '',
                sector: interet.secteurActivite ?? undefined,
                company: interet.denomination ?? undefined,
                role: interet.qualite ?? undefined,
                sharePercentage: interet.pourcentageCapital ?? undefined,
                annualIncome: interet.remunerationAnnuelle ?? undefined,
              }),
            )
          }

          // Mandate dates
          if (apiDecl.dateDebutMandat) decl.mandateStart = apiDecl.dateDebutMandat
          if (apiDecl.dateFinMandat) decl.mandateEnd = apiDecl.dateFinMandat
        } catch {
          // Non-fatal: keep the basic CSV data if the API call fails
        }
      }),
    )
  }

  return declarations
}
