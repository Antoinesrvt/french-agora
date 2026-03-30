/**
 * Server-side SIRET enrichment — calls recherche-entreprises.api.gouv.fr
 * Used in detail pages to show company names, sectors, and links.
 * Responses are cached for 24h via Next.js fetch caching.
 */

export interface SiretInfo {
  siret: string
  siren: string
  name: string
  isSiretFallback: boolean // true if the "name" in DB was just "SIRET XXXX"
  sector: string | null       // NAF section label (e.g. "Administration publique")
  nafCode: string | null       // e.g. "84.11Z"
  size: string | null          // "PME", "ETI", "GE", "TPE"
  address: string | null
  city: string | null
  postalCode: string | null
  lat: number | null
  lng: number | null
  isActive: boolean
  createdAt: string | null
  annuaireUrl: string
  pappersUrl: string
}

const NAF_SECTIONS: Record<string, string> = {
  A: 'Agriculture', B: 'Industries extractives', C: 'Industrie manufacturière',
  D: 'Énergie', E: 'Eau & environnement', F: 'Construction', G: 'Commerce',
  H: 'Transport & logistique', I: 'Hébergement & restauration',
  J: 'Information & communication', K: 'Finance & assurance', L: 'Immobilier',
  M: 'Services professionnels', N: 'Services administratifs', O: 'Administration publique',
  P: 'Enseignement', Q: 'Santé & social', R: 'Arts & spectacles',
  S: 'Autres services', T: 'Ménages', U: 'Organisations extraterritoriales',
}

export async function lookupSiret(
  siret: string | null,
  fallbackName: string | null,
): Promise<SiretInfo | null> {
  const clean = (siret ?? '').replace(/\D/g, '')
  if (clean.length !== 14) return null

  try {
    const res = await fetch(
      `https://recherche-entreprises.api.gouv.fr/search?q=${clean}&limit=1`,
      {
        headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
        next: { revalidate: 86_400 }, // 24h cache
      },
    )
    if (!res.ok) return null
    const data = await res.json()
    const r = data?.results?.[0]
    if (!r) return null

    const section = r.section_activite_principale ?? null
    const isSiretFallback = (fallbackName ?? '').startsWith('SIRET ')

    return {
      siret: r.siege?.siret ?? clean,
      siren: r.siren,
      name: r.nom_complet ?? fallbackName ?? `SIRET ${clean}`,
      isSiretFallback,
      sector: section ? (NAF_SECTIONS[section.toUpperCase()] ?? section) : null,
      nafCode: r.activite_principale ?? null,
      size: r.categorie_entreprise ?? null,
      address: r.siege?.adresse ?? null,
      city: r.siege?.libelle_commune ?? null,
      postalCode: r.siege?.code_postal ?? null,
      lat: r.siege?.latitude ? Number(r.siege.latitude) : null,
      lng: r.siege?.longitude ? Number(r.siege.longitude) : null,
      isActive: r.siege?.etat_administratif === 'A',
      createdAt: r.siege?.date_creation ?? null,
      annuaireUrl: `https://annuaire-entreprises.data.gouv.fr/entreprise/${clean}`,
      pappersUrl: `https://www.pappers.fr/entreprise/${r.nom_raison_sociale?.toLowerCase().replace(/\s+/g, '-') ?? clean}-${r.siren}`,
    }
  } catch {
    return null
  }
}

/** Format SIRET as "XXX XXX XXX XXXXX" */
export function formatSiret(siret: string | null): string {
  if (!siret) return '—'
  const s = siret.replace(/\D/g, '')
  if (s.length !== 14) return siret
  return `${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6, 9)} ${s.slice(9)}`
}
