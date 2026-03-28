import type { KyInstance } from 'ky'
import type { AnDeputy, NormalizedDeputy } from '../types.js'

interface DeputiesResponse {
  export: {
    acteurs: {
      acteur: AnDeputy[]
    }
  }
}

/**
 * Fetches all current deputies for a given legislature.
 * Uses the bulk JSON export — more reliable than paginated API.
 */
export async function fetchDeputies(
  client: KyInstance,
  legislature = '17',
): Promise<NormalizedDeputy[]> {
  const data = await client
    .get(`opendata/deputes-en-exercice/json/export.json`)
    .json<DeputiesResponse>()

  const acteurs = data.export.acteurs.acteur
  return acteurs.map((acteur) => normalizeDeputy(acteur, legislature))
}

function normalizeDeputy(raw: AnDeputy, legislature: string): NormalizedDeputy {
  const activeMandat = findActiveMandat(raw, legislature)
  const groupRef = extractGroupRef(activeMandat)
  const constituencyCode = extractConstituencyCode(activeMandat)

  return {
    id: raw.uid,
    firstName: raw.etatCivil.ident.prenom,
    lastName: raw.etatCivil.ident.nom,
    birthDate: raw.etatCivil.infoNaissance.dateNais ?? null,
    groupId: groupRef,
    constituencyCode,
    legislature,
    rawData: raw,
  }
}

function findActiveMandat(deputy: AnDeputy, legislature: string) {
  const mandats = deputy.mandats?.mandat
  if (!mandats) return null
  const list = Array.isArray(mandats) ? mandats : [mandats]
  return (
    list.find(
      (m) =>
        m.typeOrgane === 'ASSEMBLEE' &&
        m.legislature === legislature &&
        !m.dateFin,
    ) ?? null
  )
}

function extractGroupRef(mandat: AnDeputy['mandats'] extends { mandat: infer M } ? M : never) {
  if (!mandat || typeof mandat !== 'object' || !('organes' in mandat)) return null
  const refs = mandat.organes?.organeRef
  if (!refs) return null
  const list = Array.isArray(refs) ? refs : [refs]
  return list.find((r) => r.startsWith('PO')) ?? null
}

function extractConstituencyCode(mandat: ReturnType<typeof findActiveMandat>) {
  if (!mandat) return null
  const lieu = mandat.election?.lieu
  if (!lieu?.numDpt || !lieu.numCirco) return null
  return `${lieu.numDpt}-${lieu.numCirco}`
}
