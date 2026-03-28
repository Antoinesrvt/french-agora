import type { KyInstance } from 'ky'
import type { AnDossier } from '../types.js'

interface DossiersResponse {
  export: {
    dossiersLegislatifs: {
      dossier: AnDossier[]
    }
  }
}

export interface NormalizedDossier {
  id: string
  title: string
  status: string
  depositedAt: string | null
  legislature: string | null
  stages: Array<{ code: string; date: string | null; chamber: string | null }>
  rawData: AnDossier
}

export async function fetchDossiers(
  client: KyInstance,
  legislature = '17',
): Promise<NormalizedDossier[]> {
  const data = await client
    .get(`opendata/dossiers-legislatifs/json/export.json`)
    .json<DossiersResponse>()

  const dossiers = data.export.dossiersLegislatifs.dossier
  return dossiers
    .filter((d) => d.legislature === legislature)
    .map(normalizeDossier)
}

function normalizeDossier(raw: AnDossier): NormalizedDossier {
  const actes = raw.actesLegislatifs?.acteLegislatif
  const acteList = actes ? (Array.isArray(actes) ? actes : [actes]) : []

  const stages = acteList.map((a) => ({
    code: a.codeActe,
    date: a.dateActe ?? null,
    chamber: deriveChamber(a.codeActe),
  }))

  const status = deriveStatus(raw)

  return {
    id: raw.uid,
    title: raw.titre,
    status,
    depositedAt: raw.cycleDeVie?.chrono?.dateDepot ?? null,
    legislature: raw.legislature ?? null,
    stages,
    rawData: raw,
  }
}

function deriveChamber(codeActe: string): string | null {
  if (codeActe.startsWith('AN')) return 'AN'
  if (codeActe.startsWith('SN')) return 'Senat'
  if (codeActe.includes('CMP')) return 'CMP'
  return null
}

function deriveStatus(dossier: AnDossier): string {
  const etat = dossier.cycleDeVie?.etatAvancement
  if (!etat) return 'deposited'
  const map: Record<string, string> = {
    'Promulguée': 'promulgated',
    'Adoptée': 'promulgated',
    'Rejetée': 'rejected',
    'Retirée': 'withdrawn',
    'En cours': 'in_progress',
  }
  return map[etat] ?? 'in_progress'
}
