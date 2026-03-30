'use client'

import { useState } from 'react'
import { Button } from '@/components/heroui'
import { RefreshCw } from 'lucide-react'

interface TriggerButtonProps {
  job: string
}

export function TriggerButton({ job }: TriggerButtonProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')

  async function trigger() {
    setState('loading')
    try {
      const res = await fetch(`/api/sync/${job}`, { method: 'POST' })
      setState(res.ok ? 'done' : 'error')
    } catch {
      setState('error')
    }
    setTimeout(() => setState('idle'), 3000)
  }

  return (
    <Button
      size="sm"
      variant="flat"
      color={state === 'done' ? 'success' : state === 'error' ? 'danger' : 'default'}
      isLoading={state === 'loading'}
      onPress={trigger}
      startContent={state === 'idle' ? <RefreshCw size={13} /> : null}
    >
      {state === 'done' ? 'Lancé' : state === 'error' ? 'Erreur' : 'Lancer'}
    </Button>
  )
}
