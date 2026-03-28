import type { KyInstance } from 'ky'
import type { LegiSearchResponse, JoPublication } from '../types.js'

/** Search promulgated laws by title or NOR reference */
export async function searchLaws(
  client: KyInstance,
  query: string,
  page = 1,
  pageSize = 20,
): Promise<LegiSearchResponse> {
  return client
    .post('search', {
      json: {
        recherche: {
          champs: [{ criteres: [{ typeRecherche: 'TOUS_LES_MOTS', valeur: query }], operateur: 'ET' }],
          filtres: [{ facette: 'NATURE', valeurs: ['LOI', 'ORDONNANCE', 'DECRET'] }],
          pageNumber: page,
          pageSize,
          operateur: 'ET',
          sort: 'PERTINENCE',
          typePagination: 'DEFAUT',
        },
        fond: 'LEGI',
      },
    })
    .json<LegiSearchResponse>()
}

/** Fetch Journal Officiel publications for a given date range */
export async function fetchJoPublications(
  client: KyInstance,
  startDate: string,
  endDate: string,
): Promise<JoPublication[]> {
  const response = await client
    .post('consult/jo', {
      json: {
        date: startDate,
        dateFin: endDate,
        nature: ['LOI'],
      },
    })
    .json<{ results: JoPublication[] }>()

  return response.results
}
