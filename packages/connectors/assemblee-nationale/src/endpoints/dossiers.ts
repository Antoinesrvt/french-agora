import AdmZip from 'adm-zip'
import type { KyInstance } from 'ky'
import type { AnDossier } from '../types'

const DOSSIERS_ZIP_PATH =
  'static/openData/repository/17/loi/dossiers_legislatifs/Dossiers_Legislatifs.json.zip'

export interface NormalizedDossier {
  id: string
  title: string
  status: string
  depositedAt: string | null
  legislature: string | null
  stages: Array<{ code: string; date: string | null; chamber: string | null }>
  rawData: AnDossier
}

/** Extracts a string value that may be a plain string or `{"#text":"..."}` from XML→JSON conversion */
function getText(val: unknown): string {
  if (typeof val === 'string') return val
  if (typeof val === 'object' && val !== null && '#text' in val) {
    return String((val as Record<string, unknown>)['#text'] ?? '')
  }
  return ''
}

/**
 * Fetches dossiers législatifs by downloading the AN bulk ZIP export.
 * The ZIP contains one JSON file per dossier.
 */
export async function fetchDossiers(
  client: KyInstance,
  legislature = '17',
): Promise<NormalizedDossier[]> {
  const buffer = await client.get(DOSSIERS_ZIP_PATH).arrayBuffer()
  const zip = new AdmZip(Buffer.from(buffer))

  const dossiers: NormalizedDossier[] = []
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.endsWith('.json')) continue
    try {
      const content = entry.getData().toString('utf8')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = JSON.parse(content) as { dossierParlementaire?: any; dossier?: any }
      const dossierRaw = raw.dossierParlementaire ?? raw.dossier
      if (!dossierRaw) continue

      const normalized = normalizeDossier(dossierRaw as AnDossier)
      if (normalized.legislature !== legislature) continue
      dossiers.push(normalized)
    } catch {
      // skip malformed entries
    }
  }

  return dossiers
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeDossier(raw: any): NormalizedDossier {
  const actes = raw.actesLegislatifs?.acteLegislatif
  const acteList = actes ? (Array.isArray(actes) ? actes : [actes]) : []

  const stages = acteList.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (a: any) => ({
      code: getText(a.codeActe),
      date: getText(a.dateActe) || null,
      chamber: deriveChamber(getText(a.codeActe)),
    }),
  )

  const legislature = getText(raw.legislature) || null

  return {
    id: getText(raw.uid),
    title: getText(raw.titre) || getText(raw.titrePrincipal) || '',
    status: deriveStatus(raw),
    depositedAt: getText(raw.cycleDeVie?.chrono?.dateDepot) || null,
    legislature,
    stages,
    rawData: raw as AnDossier,
  }
}

function deriveChamber(codeActe: string): string | null {
  if (codeActe.startsWith('AN')) return 'AN'
  if (codeActe.startsWith('SN')) return 'Senat'
  if (codeActe.includes('CMP')) return 'CMP'
  return null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deriveStatus(dossier: any): string {
  const etat = getText(dossier.cycleDeVie?.etatAvancement)
  if (!etat) return 'deposited'
  const map: Record<string, string> = {
    Promulguée: 'promulgated',
    Adoptée: 'promulgated',
    Rejetée: 'rejected',
    Retirée: 'withdrawn',
    'En cours': 'in_progress',
  }
  return map[etat] ?? 'in_progress'
}
