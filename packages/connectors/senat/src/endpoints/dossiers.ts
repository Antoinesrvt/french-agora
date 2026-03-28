import type { KyInstance } from 'ky'
import type { SenatDossier } from '../types.js'

interface SenatDossiersResponse {
  records: Array<{ fields: SenatDossier }>
  total_count: number
}

export async function fetchSenatDossiers(
  client: KyInstance,
  limit = 100,
  offset = 0,
): Promise<SenatDossier[]> {
  const response = await client
    .get('records/1.0/search/', {
      searchParams: {
        dataset: 'dossiers-legislatifs-depuis-2013',
        rows: limit,
        start: offset,
        sort: '-dateDepot',
      },
    })
    .json<SenatDossiersResponse>()

  return response.records.map((r) => r.fields)
}
