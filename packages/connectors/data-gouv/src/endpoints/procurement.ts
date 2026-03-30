import type { KyInstance } from 'ky'
import type { DecpContract } from '../types'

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
    .json<{ resources: Array<{ url: string; format: string; title: string; last_modified: string }> }>()

  const jsonResources = dataset.resources.filter((r) => r.format.toLowerCase() === 'json')

  // Prefer monthly files (decp-YYYY-MM.json) to avoid huge annual/historical files
  // that can exceed Node.js string limits. Try current month, then previous months.
  const now = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const pattern = `decp-${yyyy}-${mm}.json`
    const match = jsonResources.find((r) => r.title === pattern || r.url.endsWith(pattern))
    if (match) return match.url
  }

  // Fallback: pick the most recently modified JSON resource that looks like a monthly file
  const monthlyPattern = /decp-\d{4}-\d{2}\.json/
  const monthly = jsonResources
    .filter((r) => monthlyPattern.test(r.title) || monthlyPattern.test(r.url))
    .sort((a, b) => new Date(b.last_modified).getTime() - new Date(a.last_modified).getTime())[0]
  if (monthly) return monthly.url

  throw new Error('No suitable monthly DECP JSON resource found')
}

export async function fetchProcurementPage(
  staticClient: KyInstance,
  url: string,
): Promise<DecpContract[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await staticClient.get(url).json<any>()

  // Current DECP shape: { marches: { marche: [...] } }
  if (data?.marches?.marche) {
    const list = data.marches.marche
    return Array.isArray(list) ? list : [list]
  }
  // Legacy shape: { marches: [...] }
  if (Array.isArray(data?.marches)) return data.marches as DecpContract[]
  // Paginated shape: { data: [...] }
  if (Array.isArray(data?.data)) return data.data as DecpContract[]

  return []
}
