/**
 * recherche-entreprises.api.gouv.fr
 * Free French government API — no API key required.
 * Returns company data for a given SIRET or search query.
 */

export interface EntrepriseResult {
  siren: string
  nom_complet: string
  nom_raison_sociale: string | null
  sigle: string | null
  nombre_etablissements_ouverts: number
  categorie_entreprise: 'TPE' | 'PME' | 'ETI' | 'GE' | null
  activite_principale: string | null
  section_activite_principale: string | null
  nature_juridique: string | null
  siege: {
    siret: string
    adresse: string | null
    code_postal: string | null
    libelle_commune: string | null
    departement: string | null
    region: string | null
    latitude: string | null
    longitude: string | null
    etat_administratif: 'A' | 'F' | null
    date_creation: string | null
    tranche_effectif_salarie: string | null
    activite_principale: string | null
  }
}

interface SearchResponse {
  results: EntrepriseResult[]
  total_results: number
  page: number
  per_page: number
}

const BASE = 'https://recherche-entreprises.api.gouv.fr'

/**
 * Look up a company by SIRET (14 digits) or SIREN (9 digits).
 * Returns null if not found or on network error.
 */
export async function lookupEntreprise(siret: string): Promise<EntrepriseResult | null> {
  const clean = siret.replace(/\D/g, '')
  if (clean.length !== 14 && clean.length !== 9) return null

  try {
    const res = await fetch(`${BASE}/search?q=${clean}&limit=1`, {
      headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
    })
    if (!res.ok) return null
    const json = await res.json() as SearchResponse
    return json.results?.[0] ?? null
  } catch {
    return null
  }
}

/**
 * Human-readable label for a NAF/APE activity code section.
 * Uses the A-U section letters from the INSEE nomenclature.
 */
export function nafSectionLabel(section: string | null): string {
  const MAP: Record<string, string> = {
    A: 'Agriculture',
    B: 'Industries extractives',
    C: 'Industrie manufacturière',
    D: 'Énergie',
    E: 'Eau & environnement',
    F: 'Construction',
    G: 'Commerce',
    H: 'Transport & logistique',
    I: 'Hébergement & restauration',
    J: 'Information & communication',
    K: 'Finance & assurance',
    L: 'Immobilier',
    M: 'Services professionnels',
    N: 'Services administratifs',
    O: 'Administration publique',
    P: 'Enseignement',
    Q: 'Santé & social',
    R: 'Arts & spectacles',
    S: 'Autres services',
    T: 'Ménages',
    U: 'Organisations extraterritoriales',
  }
  return section ? (MAP[section.toUpperCase()] ?? section) : 'Inconnu'
}

/**
 * Human-readable label for company size category.
 */
export function categorieSizeLabel(cat: string | null): string {
  const MAP: Record<string, string> = {
    TPE: 'Très petite entreprise (< 10 salariés)',
    PME: 'Petite ou moyenne entreprise (< 250 salariés)',
    ETI: 'Entreprise de taille intermédiaire (< 5 000 salariés)',
    GE: 'Grande entreprise (≥ 5 000 salariés)',
  }
  return cat ? (MAP[cat] ?? cat) : '—'
}
