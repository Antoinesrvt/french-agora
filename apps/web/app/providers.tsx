'use client'

import { HeroUIProvider } from '@/components/heroui'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter()
  return <HeroUIProvider navigate={router.push}>{children}</HeroUIProvider>
}
