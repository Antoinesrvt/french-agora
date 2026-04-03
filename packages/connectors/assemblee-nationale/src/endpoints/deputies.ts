import AdmZip from 'adm-zip'
import type { KyInstance } from 'ky'
import type { AnDeputy, NormalizedDeputy } from '../types'

const DEPUTIES_ZIP_PATH =
  'static/openData/repository/17/amo/deputes_actifs_mandats_actifs_organes/AMO10_deputes_actifs_mandats_actifs_organes.json.zip'

/** Extracts a string value that may be a plain string or an XML-to-JSON converted `{"#text":"..."}` object */
function getText(val: unknown): string {
  if (typeof val === 'string') return val
  if (typeof val === 'object' && val !== null && '#text' in val) {
    return String((val as Record<string, unknown>)['#text'] ?? '')
  }
  return ''
}

/**
 * Fetches all active deputies by downloading the AN bulk ZIP export.
 * The ZIP contains one JSON file per deputy in json/acteur/.
 */
export async function fetchDeputies(client: KyInstance): Promise<NormalizedDeputy[]> {
  const buffer = await client.get(DEPUTIES_ZIP_PATH).arrayBuffer()
  const zip = new AdmZip(Buffer.from(buffer))

  const deputies: NormalizedDeputy[] = []
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.startsWith('json/acteur/') || !entry.entryName.endsWith('.json')) continue
    try {
      const content = entry.getData().toString('utf8')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = JSON.parse(content) as { acteur: any }
      if (!raw.acteur) continue
      const normalized = normalizeDeputy(raw.acteur as AnDeputy)
      if (normalized) deputies.push(normalized)
    } catch {
      // skip malformed entries
    }
  }

  return deputies
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeDeputy(raw: any): NormalizedDeputy | null {
  const id = getText(raw.uid)
  if (!id) return null

  const ident = raw.etatCivil?.ident ?? {}
  const firstName = getText(ident.prenom) || ''
  const lastName = getText(ident.nom) || ''
  const birthDate = raw.etatCivil?.infoNaissance?.dateNais
    ? getText(raw.etatCivil.infoNaissance.dateNais)
    : null

  const mandats = raw.mandats?.mandat
  const mandatList = mandats ? (Array.isArray(mandats) ? mandats : [mandats]) : []

  // ASSEMBLEE mandat → constituency code; GP mandat → parliamentary group
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeAssembleeMandat = mandatList.find((m: any) =>
    getText(m.typeOrgane) === 'ASSEMBLEE' && getText(m.legislature) === '17' && !m.dateFin,
  ) ?? null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeGpMandat = mandatList.find((m: any) =>
    getText(m.typeOrgane) === 'GP' && getText(m.legislature) === '17' && !m.dateFin,
  ) ?? null

  const groupId = extractOrganeRef(activeGpMandat)
  const constituencyCode = extractConstituencyCode(activeAssembleeMandat)
  const lieu = activeAssembleeMandat?.election?.lieu ?? null
  const department = lieu ? (getText(lieu.departement) || null) : null
  const region = lieu ? (getText(lieu.region) || null) : null

  // Build a readable constituency label from available data
  let constituencyLabel: string | null = null
  if (lieu) {
    const numCirco = getText(lieu.numCirco)
    const deptName = department
    const nomCirco = getText(lieu.nomCirco)
    if (nomCirco) {
      constituencyLabel = nomCirco
    } else if (numCirco && deptName) {
      const ordinal = numCirco === '1' ? '1re' : `${numCirco}e`
      constituencyLabel = `${ordinal} circonscription — ${deptName}`
    }
  }

  // AN photo URL follows a deterministic pattern
  const photoUrl = `https://www.assemblee-nationale.fr/dyn/deputes/${id}.jpg`

  return {
    id,
    firstName,
    lastName,
    birthDate,
    groupId,
    constituencyCode,
    constituencyLabel,
    department,
    region,
    photoUrl,
    legislature: '17',
    rawData: raw as AnDeputy,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractOrganeRef(mandat: any): string | null {
  if (!mandat) return null
  const refs = mandat.organes?.organeRef
  if (!refs) return null
  const list: string[] = Array.isArray(refs)
    ? refs.map((r: unknown) => getText(r))
    : [getText(refs)]
  return list.find((r) => r.startsWith('PO')) ?? null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractConstituencyCode(mandat: any): string | null {
  if (!mandat) return null
  const lieu = mandat.election?.lieu
  if (!lieu) return null
  const numDpt = getText(lieu.numDpt)
  const numCirco = getText(lieu.numCirco)
  if (!numDpt || !numCirco) return null
  return `${numDpt}-${numCirco}`
}

export interface NormalizedGroup {
  id: string
  name: string
  shortName: string
  color: string | null
}

/**
 * Extracts parliamentary groups (codeType=GP) from the same deputies bulk ZIP.
 * Must be synced before deputies to satisfy the FK constraint.
 */
export async function fetchGroups(client: KyInstance): Promise<NormalizedGroup[]> {
  const buffer = await client.get(DEPUTIES_ZIP_PATH).arrayBuffer()
  const zip = new AdmZip(Buffer.from(buffer))

  const groups: NormalizedGroup[] = []
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.startsWith('json/organe/') || !entry.entryName.endsWith('.json')) continue
    try {
      const content = entry.getData().toString('utf8')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = JSON.parse(content) as { organe: any }
      const o = raw.organe
      if (!o || o.codeType !== 'GP') continue
      const id = getText(o.uid)
      const name = getText(o.libelle)
      const shortName = getText(o.libelleAbrev) || getText(o.libelleAbrege) || name.slice(0, 10)
      if (!id || !name) continue
      groups.push({ id, name, shortName, color: o.couleurAssociee ?? null })
    } catch {
      // skip malformed entries
    }
  }

  return groups
}
