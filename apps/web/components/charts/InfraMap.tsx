'use client'

import 'maplibre-gl/dist/maplibre-gl.css'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl/maplibre'
import { useState } from 'react'
import { Card, CardBody, Chip } from '@/components/heroui'
import { PALETTE } from '@agora/ui'

interface Project {
  id: string
  name: string
  type: string
  status: string
  lat: string | null
  lng: string | null
  region: string | null
  budgetAllocated: number | null
}

interface InfraMapProps {
  projects: Project[]
}

const TYPE_COLOR: Record<string, string> = {
  rail: PALETTE.primary,
  road: PALETTE.vote.abstention,
  energy: PALETTE.vote.for,
  digital: PALETTE.groups.center,
  housing: PALETTE.danger,
  water: PALETTE.groups.centerRight,
  other: PALETTE.textMuted,
}

const STATUS_CHIP: Record<string, 'success' | 'warning' | 'default' | 'danger'> = {
  completed: 'success',
  in_progress: 'warning',
  planned: 'default',
  abandoned: 'danger',
  suspended: 'danger',
}

function formatBudget(n: number | null): string {
  if (!n) return '—'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} Md€`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(0)} M€`
  return `${n.toLocaleString('fr-FR')} €`
}

/**
 * Interactive MapLibre map of infrastructure projects.
 * Uses react-map-gl/maplibre with the OpenFreeMap Positron style (no API key).
 */
export function InfraMap({ projects }: InfraMapProps) {
  const [selected, setSelected] = useState<Project | null>(null)

  const geoProjects = projects.filter((p) => p.lat && p.lng)

  return (
    <div className="relative h-[520px] w-full overflow-hidden rounded-xl border border-divider">
      <Map
        initialViewState={{ longitude: 2.3, latitude: 46.5, zoom: 5 }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://tiles.openfreemap.org/styles/positron"
      >
        <NavigationControl position="top-right" />

        {geoProjects.map((project) => (
          <Marker
            key={project.id}
            longitude={Number(project.lng)}
            latitude={Number(project.lat)}
            onClick={(e) => {
              e.originalEvent.stopPropagation()
              setSelected(project)
            }}
          >
            <div
              className="h-3 w-3 cursor-pointer rounded-full border-2 border-surface shadow-sm transition-transform hover:scale-125"
              style={{ backgroundColor: TYPE_COLOR[project.type] ?? PALETTE.textMuted }}
            />
          </Marker>
        ))}

        {selected && selected.lat && selected.lng && (
          <Popup
            longitude={Number(selected.lng)}
            latitude={Number(selected.lat)}
            onClose={() => setSelected(null)}
            closeButton={true}
            closeOnClick={false}
            maxWidth="280px"
          >
            <Card shadow="none" className="border-0">
              <CardBody className="gap-2 p-3">
                <p className="text-sm font-semibold text-foreground">{selected.name}</p>
                <div className="flex flex-wrap gap-1">
                  <Chip size="sm" variant="flat" color={STATUS_CHIP[selected.status] ?? 'default'}>
                    {selected.status}
                  </Chip>
                  <Chip size="sm" variant="bordered">
                    {selected.type}
                  </Chip>
                </div>
                {selected.region && (
                  <p className="text-xs text-default-500">{selected.region}</p>
                )}
                <p className="text-xs text-default-500">
                  Budget : <span className="font-medium">{formatBudget(selected.budgetAllocated)}</span>
                </p>
              </CardBody>
            </Card>
          </Popup>
        )}
      </Map>
    </div>
  )
}
