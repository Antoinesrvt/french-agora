import type { KyInstance } from 'ky'
import type { Commune, Departement, Region } from '../types.js'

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

export async function fetchAllDepartements(client: KyInstance): Promise<Departement[]> {
  return client.get('departements').json<Departement[]>()
}

export async function fetchAllRegions(client: KyInstance): Promise<Region[]> {
  return client.get('regions').json<Region[]>()
}
