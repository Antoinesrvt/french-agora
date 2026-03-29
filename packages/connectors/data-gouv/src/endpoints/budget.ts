import type { KyInstance } from 'ky'
import type { BudgetRow } from '../types'

/** Dataset slugs/IDs for budget data on data.gouv.fr (PLF = project de loi de finances) */
const BUDGET_DATASETS: Record<string, string> = {
  plf: 'plf-2025-depenses-2025-selon-destination',
  execution: 'plf-2025-depenses-2025-selon-destination', // fallback to same until execution dataset is identified
}

export async function getBudgetResourceUrl(
  apiClient: KyInstance,
  type: 'plf' | 'execution' = 'plf',
  year?: number,
): Promise<string> {
  const datasetId = BUDGET_DATASETS[type]
  const dataset = await apiClient
    .get(`datasets/${datasetId}/`)
    .json<{ resources: Array<{ url: string; title: string; format: string }> }>()

  const targetYear = year ?? new Date().getFullYear()
  // Prefer: JSON resource matching the year → any JSON resource → first resource
  const resource =
    dataset.resources.find(
      (r) => r.title.includes(String(targetYear)) && r.format.toLowerCase() === 'json',
    ) ??
    dataset.resources.find((r) => r.format.toLowerCase() === 'json') ??
    dataset.resources[0]

  if (!resource) throw new Error(`No budget resource found for year ${targetYear}`)
  return resource.url
}

export async function fetchBudget(
  staticClient: KyInstance,
  url: string,
): Promise<BudgetRow[]> {
  return staticClient.get(url).json<BudgetRow[]>()
}
