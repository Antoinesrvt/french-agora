import type { KyInstance } from 'ky'
import type { Commune, Departement, Region } from '../types'

export async function fetchCommune(client: KyInstance, code: string): Promise<Commune> {
  return client
    .get(`communes/${code}`, {
      searchParams: { fields: 'code,nom,codeDepartement,codeRegion,codesPostaux,population,centre', format: 'json' },
    })
    .json<Commune>()
}

export async function fetchCommunesByDepartement(
  client: KyInstance,
  codeDepartement: string,
): Promise<Commune[]> {
  return client
    .get('communes', {
      searchParams: { codeDepartement, fields: 'code,nom,codeDepartement,codeRegion,population,centre', format: 'json' },
    })
    .json<Commune[]>()
}

/**
 * Search communes by name, returns the best match with centre coordinates.
 * Useful for geocoding commune names from France Relance data.
 */
export async function fetchCommuneByName(
  client: KyInstance,
  nom: string,
  codeDepartement?: string,
): Promise<Commune | null> {
  const params: Record<string, string> = {
    nom,
    fields: 'code,nom,codeDepartement,codeRegion,centre',
    format: 'json',
    limit: '1',
  }
  if (codeDepartement) params.codeDepartement = codeDepartement
  const results = await client.get('communes', { searchParams: params }).json<Commune[]>()
  return results[0] ?? null
}

export async function fetchAllDepartements(client: KyInstance): Promise<Departement[]> {
  return client.get('departements').json<Departement[]>()
}

export async function fetchAllRegions(client: KyInstance): Promise<Region[]> {
  return client.get('regions').json<Region[]>()
}
