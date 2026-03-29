'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Select, SelectItem } from '@/components/heroui'

const ALL_KEY = '__all__'

interface FilterSelectProps {
  param: string
  allLabel: string
  options: { value: string; label: string }[]
  currentValue?: string
  className?: string
}

/**
 * A Select dropdown that reads/writes a single URL query param.
 * Pass `currentValue` from the server component (searchParams) to avoid
 * needing useSearchParams for the initial render.
 */
export function FilterSelect({ param, allLabel, options, currentValue, className }: FilterSelectProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const selected = currentValue ?? searchParams.get(param) ?? ALL_KEY

  function navigate(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === ALL_KEY || !value) {
      params.delete(param)
    } else {
      params.set(param, value)
    }
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const allOptions = [{ value: ALL_KEY, label: allLabel }, ...options]

  return (
    <Select
      size="sm"
      items={allOptions}
      selectedKeys={[selected === '' ? ALL_KEY : selected]}
      onChange={(e) => navigate(e.target.value)}
      className={className ?? 'w-48'}
      aria-label={allLabel}
      variant="bordered"
      classNames={{ trigger: 'h-9 min-h-9 bg-default-50 border-default-200 data-[open=true]:border-primary' }}
    >
      {(opt) => <SelectItem key={opt.value}>{opt.label}</SelectItem>}
    </Select>
  )
}
