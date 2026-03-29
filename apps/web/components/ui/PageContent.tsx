import { cn } from '@agora/ui'
import type { ReactNode } from 'react'

export function PageContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-screen-xl px-6 py-6', className)}>
      {children}
    </div>
  )
}
