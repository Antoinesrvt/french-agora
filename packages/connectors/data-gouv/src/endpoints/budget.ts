import type { KyInstance } from 'ky'
import type { BudgetRow } from '../types.js'

/** Dataset IDs for budget data on data.gouv.fr */
const BUDGET_DATASETS: Record<string, string> = {
  plf: '5369992aa3a729239d205277',
  execution: '536999baa3a729239d20527e',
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
  const resource = dataset.resources.find(
    (r) => r.title.includes(String(targetYear)) && r.format.toLowerCase() === 'json',
  ) ?? dataset.resources[0]

  if (!resource) throw new Error(`No budget resource found for year ${targetYear}`)
  return resource.url
}

export async function fetchBudget(
  staticClient: KyInstance,
  url: string,
): Promise<BudgetRow[]> {
  return staticClient.get(url).json<BudgetRow[]>()
}
