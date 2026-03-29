'use client'

import { HeroUIProvider } from '@/components/heroui'
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  return <HeroUIProvider>{children}</HeroUIProvider>
}
