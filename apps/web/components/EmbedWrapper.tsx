/**
 * Server component that reads the ?embed=true query param
 * and conditionally wraps children with the Nav.
 */
import type { ReactNode } from 'react'
import { Nav } from './Nav'

interface EmbedWrapperProps {
  children: ReactNode
  searchParams: Promise<{ embed?: string; theme?: string }>
}

export async function EmbedWrapper({ children, searchParams }: EmbedWrapperProps) {
  const params = await searchParams
  const isEmbed = params.embed === 'true'

  if (isEmbed) {
    return <>{children}</>
  }

  return (
    <>
      <Nav />
      <main className="flex min-h-[calc(100vh-64px)] flex-col">{children}</main>
    </>
  )
}
