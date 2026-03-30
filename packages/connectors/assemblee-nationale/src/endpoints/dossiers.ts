import AdmZip from 'adm-zip'
import type { KyInstance } from 'ky'
import type { AnDossier } from '../types'

const DOSSIERS_ZIP_PATH =
  'static/openData/repository/17/loi/dossiers_legislatifs/Dossiers_Legislatifs.json.zip'

export interface NormalizedDossier {
  id: string
  title: string
  status: string
  originChamber: string | null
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
 * Recursively walks actesLegislatifs to find the first act whose codeActe ends with '-DEPOT'
 * and returns its dateActe. The deposit date is always in a nested sub-act, not at the root.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findDepositDate(acteList: any[]): string | null {
  for (const acte of acteList) {
    const code = getText(acte.codeActe)
    if (code.endsWith('-DEPOT') || code === 'DEPOT') {
      const date = getText(acte.dateActe)
      if (date) return date
    }
    const nested = acte.actesLegislatifs?.acteLegislatif
    if (nested) {
      const nestedList = Array.isArray(nested) ? nested : [nested]
      const found = findDepositDate(nestedList)
      if (found) return found
    }
  }
  return null
}

/**
 * Recursively collects all codeActe values from nested actesLegislatifs.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function collectAllCodes(acteList: any[]): string[] {
  const codes: string[] = []
  for (const acte of acteList) {
    codes.push(getText(acte.codeActe))
    const nested = acte.actesLegislatifs?.acteLegislatif
    if (nested) {
      const nestedList = Array.isArray(nested) ? nested : [nested]
      codes.push(...collectAllCodes(nestedList))
    }
  }
  return codes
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

  // Title: actual field is raw.titreDossier.titre (not raw.titre which is always absent)
  const title =
    getText(raw.titreDossier?.titre) ||
    getText(raw.titre) ||
    getText(raw.titrePrincipal) ||
    ''

  // Origin chamber: derived from the first top-level act code (e.g. "AN1" → "AN")
  const originChamber = acteList.length > 0 ? deriveChamber(getText(acteList[0].codeActe)) : null

  // Deposit date: buried in nested sub-acts with code ending in "-DEPOT"
  const depositedAt = findDepositDate(acteList)

  return {
    id: getText(raw.uid),
    title,
    status: deriveStatus(acteList),
    originChamber,
    depositedAt,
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

/**
 * Derives legislative status from the flat list of all act codes.
 * Top-level codes (AN1, SN1, AN2, PROM, CMP, ...) represent stages.
 * PROM is the actual promulgation code used by the AN export.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function deriveStatus(acteList: any[]): string {
  const topCodes = acteList.map((a: any) => getText(a.codeActe))
  const allCodes = collectAllCodes(acteList)

  // Promulgated: PROM is the real AN code; also check verbose variants
  if (topCodes.includes('PROM') || allCodes.some((c) => c.includes('PROMULGATION') || c.includes('PROMULG'))) {
    return 'promulgated'
  }
  // Rejected / withdrawn
  if (allCodes.some((c) => c.includes('REJET') || c.includes('ARRETDEF'))) return 'rejected'
  if (allCodes.some((c) => c === 'RETR' || c.endsWith('-RETR'))) return 'withdrawn'

  // CMP (commission mixte paritaire)
  if (topCodes.some((c) => c.startsWith('CMP'))) return 'cmp'

  // Later stage codes (second reading, nouvelle lecture, lecture définitive, etc.)
  const secondReadingCodes = ['AN2', 'SN2', 'ANNLEC', 'SNNLEC', 'ANLDEF', 'AN20', 'AN21']
  if (topCodes.some((c) => secondReadingCodes.includes(c))) return 'second_reading'

  // First reading at either chamber, or lecture unique (international treaties etc.)
  if (topCodes.some((c) => c === 'AN1' || c === 'SN1' || c === 'ANLUNI')) {
    if (allCodes.some((c) => c.endsWith('-COM'))) return 'in_committee'
    return 'first_reading'
  }

  return 'deposited'
}
