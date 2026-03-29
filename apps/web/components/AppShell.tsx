'use client'

import { Suspense, type ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'
import { Nav } from './Nav'

function AppShellInner({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams()
  const isEmbed = searchParams.get('embed') === 'true'

  if (isEmbed) {
    return <div className="flex min-h-screen flex-col">{children}</div>
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Nav />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen flex-col bg-background">{children}</div>}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  )
}
