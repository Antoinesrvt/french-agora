import type { KyInstance } from 'ky'
import type { DecpContract } from '../types.js'

/** Dataset ID for DECP on data.gouv.fr */
const DECP_DATASET_ID = '5cd57bf68b4c4179299eb0e9'

interface DecpResponse {
  data: DecpContract[]
  next_page?: string
}

/**
 * Streams procurement contracts from the DECP dataset.
 * Returns a URL to the latest resource file for direct bulk download.
 */
export async function getDecpResourceUrl(apiClient: KyInstance): Promise<string> {
  const dataset = await apiClient
    .get(`datasets/${DECP_DATASET_ID}/`)
    .json<{ resources: Array<{ url: string; format: string; last_modified: string }> }>()

  const jsonResource = dataset.resources
    .filter((r) => r.format.toLowerCase() === 'json')
    .sort((a, b) => new Date(b.last_modified).getTime() - new Date(a.last_modified).getTime())[0]

  if (!jsonResource) {
    throw new Error('No JSON resource found in DECP dataset')
  }

  return jsonResource.url
}

export async function fetchProcurementPage(
  staticClient: KyInstance,
  url: string,
): Promise<DecpContract[]> {
  const data = await staticClient.get(url).json<DecpResponse | { marches: DecpContract[] }>()

  if ('marches' in data) return data.marches
  if ('data' in data) return data.data
  return []
}
