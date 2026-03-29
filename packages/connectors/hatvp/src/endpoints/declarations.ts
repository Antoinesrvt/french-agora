import type { NormalizedHatvpDeclaration } from '../types'

const HATVP_LIST_CSV_URL = 'https://www.hatvp.fr/livraison/opendata/liste.csv'

/**
 * Fetches HATVP declarations from the CSV bulk export.
 * The CSV contains one row per declaration (deputies have multiple rows — dia, dsp, etc.).
 * We filter for deputies (type_mandat = "depute") and take the most recent declaration per person.
 *
 * Note: interests and patrimoine data require per-file XML parsing; they are not available
 * in the CSV. These fields are left empty but the basic declaration metadata is synced.
 */
export async function fetchAllDeclarations(): Promise<NormalizedHatvpDeclaration[]> {
  const response = await fetch(HATVP_LIST_CSV_URL)
  if (!response.ok) throw new Error(`HATVP CSV fetch failed: ${response.status}`)

  const text = await response.text()
  const lines = text.split('\n').filter((l) => l.trim())
  if (lines.length < 2) return []

  const headers = lines[0]!.split(';')
  const col = (name: string) => headers.indexOf(name)

  const iCivil = col('civilite')
  const iPrenom = col('prenom')
  const iNom = col('nom')
  const iTypeMandat = col('type_mandat')
  const iQualite = col('qualite')
  const iTypeDoc = col('type_document')
  const iDateDepot = col('date_depot')
  const iStatut = col('statut_publication')
  const iIdOrigine = col('id_origine')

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
    // Only override if we don't have a diam declaration yet
    const existing = byDeputy.get(idOrigine)
    const isInterestDecl = typeDoc === 'dia' || typeDoc === 'diam'
    const existingIsInterest =
      existing?.declarationType === 'diam' || existing?.declarationType === 'dia'

    if (existing && existingIsInterest && typeDoc === 'dia') continue // already have a better one
    if (existing && existing.declarationType === 'diam' && typeDoc === 'diam') {
      // Keep the more recent one
      const existingDate = existing.declaredAt ?? ''
      const newDate = row[iDateDepot]?.trim() ?? ''
      if (newDate <= existingDate) continue
    }

    // Build AN deputy ID from id_origine (numeric) → "PA{id}"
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

  return Array.from(byDeputy.values())
}
