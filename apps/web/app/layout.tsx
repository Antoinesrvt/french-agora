import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Providers } from './providers'
import { AppShell } from '@/components/AppShell'
import './globals.css'

export const metadata: Metadata = {
  title: 'Agora — Tableau de bord civique français',
  description:
    "Suivez en temps réel les votes à l'Assemblée nationale, les projets de loi, le budget de l'État, et les projets d'infrastructure. Données publiques, open source.",
  keywords: ['politique française', 'assemblée nationale', 'transparence', 'open data', 'démocratie'],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  )
}
