'use client'

import { useEffect } from 'react'
import { Button } from '@/components/heroui'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const isDbDown =
    error.message?.includes('ECONNREFUSED') ||
    error.message?.includes('connect') ||
    (error as { code?: string }).code === 'ECONNREFUSED' ||
    error.toString().includes('ECONNREFUSED')

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/10">
        <AlertTriangle size={28} className="text-danger" />
      </div>

      {isDbDown ? (
        <>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-bold text-foreground">Base de données inaccessible</h2>
            <p className="max-w-sm text-sm text-default-500">
              Impossible de se connecter à PostgreSQL (port 5432).
              Assurez-vous que le serveur de base de données est démarré.
            </p>
          </div>
          <code className="rounded-lg bg-default-100 px-4 py-2 font-mono text-xs text-default-600">
            docker compose up -d postgres
          </code>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <h2 className="text-xl font-bold text-foreground">Une erreur est survenue</h2>
            <p className="max-w-sm text-sm text-default-500">
              {error.message || 'Erreur inattendue lors du chargement de la page.'}
            </p>
          </div>
        </>
      )}

      <Button
        color="primary"
        variant="flat"
        startContent={<RefreshCw size={14} />}
        onPress={reset}
      >
        Réessayer
      </Button>
    </div>
  )
}
