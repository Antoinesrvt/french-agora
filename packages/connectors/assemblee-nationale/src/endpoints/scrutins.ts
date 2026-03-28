import type { KyInstance } from 'ky'
import type { AnScrutin, AnVotant, NormalizedScrutin } from '../types.js'

interface ScrutinsResponse {
  export: {
    scrutins: {
      scrutin: AnScrutin[]
    }
  }
}

/** Fetch all votes (scrutins) for a legislature from the bulk export */
export async function fetchScrutins(
  client: KyInstance,
  legislature = '17',
): Promise<NormalizedScrutin[]> {
  const data = await client
    .get(`opendata/scrutins/json/export.json`)
    .json<ScrutinsResponse>()

  const scrutins = data.export.scrutins.scrutin
  return scrutins
    .filter((s) => s.sessionRef?.includes(legislature))
    .map(normalizeScrutin)
}

function normalizeScrutin(raw: AnScrutin): NormalizedScrutin {
  const synth = raw.syntheseVote
  const result = raw.sort.code === 'adopté' ? 'adopted' : raw.sort.code === 'rejeté' ? 'rejected' : 'unknown'

  const deputyVotes = extractDeputyVotes(raw)

  return {
    id: raw.uid,
    date: raw.dateScrutin,
    title: raw.titre,
    result,
    forCount: synth.pour.nombre ?? 0,
    againstCount: synth.contre.nombre ?? 0,
    abstentionCount: synth.abstentions.nombre ?? 0,
    missingCount: synth.nonVotants.nombre ?? 0,
    deputyVotes,
    rawData: raw,
  }
}

function extractDeputyVotes(raw: AnScrutin) {
  const votes: NormalizedScrutin['deputyVotes'] = []
  const organes = raw.ventilationVotes?.organe
  if (!organes) return votes

  const organeList = Array.isArray(organes) ? organes : [organes]

  for (const organe of organeList) {
    const gv = organe.groupVote
    for (const votant of toList(gv.pour?.votant)) {
      votes.push({ deputyId: votant.acteurRef, position: 'for' })
    }
    for (const votant of toList(gv.contre?.votant)) {
      votes.push({ deputyId: votant.acteurRef, position: 'against' })
    }
    for (const votant of toList(gv.abstentions?.votant)) {
      votes.push({ deputyId: votant.acteurRef, position: 'abstention' })
    }
    for (const votant of toList(gv.nonVotants?.votant)) {
      votes.push({ deputyId: votant.acteurRef, position: 'missing' })
    }
  }

  return votes
}

function toList(v: AnVotant | AnVotant[] | undefined): AnVotant[] {
  if (!v) return []
  return Array.isArray(v) ? v : [v]
}
