import AdmZip from 'adm-zip'
import type { KyInstance } from 'ky'
import type { AnScrutin, AnVotant, NormalizedScrutin } from '../types'

const SCRUTINS_ZIP_PATH =
  'static/openData/repository/17/loi/scrutins/Scrutins.json.zip'

/** Extracts a string value that may be a plain string or `{"#text":"..."}` from XML→JSON conversion */
function getText(val: unknown): string {
  if (typeof val === 'string') return val
  if (typeof val === 'object' && val !== null && '#text' in val) {
    return String((val as Record<string, unknown>)['#text'] ?? '')
  }
  return ''
}

function getNumber(val: unknown): number {
  const n = Number(getText(val) || val)
  return isNaN(n) ? 0 : n
}

/**
 * Fetches all scrutins by downloading the AN bulk ZIP export.
 * The ZIP contains one JSON file per scrutin in json/scrutin/.
 * Pass `since` to only return scrutins after a given ISO date string.
 */
export async function fetchScrutins(
  client: KyInstance,
  _legislature = '17',
  since?: string,
): Promise<NormalizedScrutin[]> {
  const buffer = await client.get(SCRUTINS_ZIP_PATH).arrayBuffer()
  const zip = new AdmZip(Buffer.from(buffer))

  const scrutins: NormalizedScrutin[] = []
  for (const entry of zip.getEntries()) {
    if (!entry.entryName.startsWith('json/scrutin/') || !entry.entryName.endsWith('.json')) continue
    try {
      const content = entry.getData().toString('utf8')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = JSON.parse(content) as { scrutin: any }
      if (!raw.scrutin) continue
      const normalized = normalizeScrutin(raw.scrutin as AnScrutin)
      if (since && normalized.date < since) continue
      scrutins.push(normalized)
    } catch {
      // skip malformed entries
    }
  }

  return scrutins
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeScrutin(raw: any): NormalizedScrutin {
  const synth = raw.syntheseVote ?? {}
  const sortCode = getText(raw.sort?.code) || getText(raw.sort?.libelle) || ''
  const result =
    sortCode.toLowerCase().includes('adopt') || sortCode.toLowerCase() === 'adopté'
      ? 'adopted'
      : sortCode.toLowerCase().includes('rejet') || sortCode.toLowerCase() === 'rejeté'
        ? 'rejected'
        : 'unknown'

  return {
    id: getText(raw.uid),
    date: getText(raw.dateScrutin),
    title: getText(raw.titre) || getText(raw.title) || '',
    result,
    forCount: getNumber(synth.pour?.nombre ?? synth.pour?.nombrePour),
    againstCount: getNumber(synth.contre?.nombre ?? synth.contre?.nombreContre),
    abstentionCount: getNumber(synth.abstentions?.nombre ?? synth.abstentions?.nombreAbstentions),
    missingCount: getNumber(synth.nonVotants?.nombre),
    deputyVotes: extractDeputyVotes(raw),
    rawData: raw as AnScrutin,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractDeputyVotes(raw: any): NormalizedScrutin['deputyVotes'] {
  const votes: NormalizedScrutin['deputyVotes'] = []
  const organes = raw.ventilationVotes?.organe
  if (!organes) return votes

  const organeList = Array.isArray(organes) ? organes : [organes]
  for (const organe of organeList) {
    const gv = organe.groupVote
    if (!gv) continue
    for (const votant of toList(gv.pour?.votant)) {
      votes.push({ deputyId: getText(votant.acteurRef), position: 'for' })
    }
    for (const votant of toList(gv.contre?.votant)) {
      votes.push({ deputyId: getText(votant.acteurRef), position: 'against' })
    }
    for (const votant of toList(gv.abstentions?.votant)) {
      votes.push({ deputyId: getText(votant.acteurRef), position: 'abstention' })
    }
    for (const votant of toList(gv.nonVotants?.votant)) {
      votes.push({ deputyId: getText(votant.acteurRef), position: 'missing' })
    }
  }
  return votes.filter((v) => v.deputyId)
}

function toList(v: AnVotant | AnVotant[] | unknown): AnVotant[] {
  if (!v) return []
  return Array.isArray(v) ? (v as AnVotant[]) : [v as AnVotant]
}
