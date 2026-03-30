'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { BudgetTreemap } from './BudgetTreemap'

interface BudgetNode {
  ministry: string | null
  allocatedCp: number | null
  executedCp: number | null
}

interface BudgetTreemapClientProps {
  data: BudgetNode[]
  selectedMinistry?: string
}

/**
 * Client wrapper around BudgetTreemap that handles click-to-drill-down.
 * Clicking a ministry cell sets ?ministry=X in the URL.
 */
export function BudgetTreemapClient({ data, selectedMinistry }: BudgetTreemapClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function handleNodeClick(ministryName: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (params.get('ministry') === ministryName) {
      params.delete('ministry')
    } else {
      params.set('ministry', ministryName)
    }
    router.push(`?${params.toString()}`)
  }

  return (
    <BudgetTreemap
      data={data}
      onNodeClick={handleNodeClick}
      selectedMinistry={selectedMinistry}
    />
  )
}
