import type { KyInstance } from 'ky'
import type {
  HatvpPagedResponse,
  HatvpRawDeclaration,
  NormalizedHatvpDeclaration,
} from '../types.js'

const PAGE_SIZE = 100

/** Fetches all declarations, paginating automatically */
export async function fetchAllDeclarations(
  client: KyInstance,
): Promise<NormalizedHatvpDeclaration[]> {
  const first = await client
    .get('declarations', { searchParams: { page: 1, perPage: PAGE_SIZE } })
    .json<HatvpPagedResponse<HatvpRawDeclaration>>()

  const totalPages = Math.ceil(first.meta.total / PAGE_SIZE)
  const results = [...first.data]

  if (totalPages > 1) {
    const pages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        client
          .get('declarations', { searchParams: { page: i + 2, perPage: PAGE_SIZE } })
          .json<HatvpPagedResponse<HatvpRawDeclaration>>(),
      ),
    )
    for (const page of pages) results.push(...page.data)
  }

  return results.map(normalizeDeclaration)
}

function normalizeDeclaration(raw: HatvpRawDeclaration): NormalizedHatvpDeclaration {
  return {
    id: raw.id,
    firstName: raw.prenom,
    lastName: raw.nom,
    position: raw.fonction ?? null,
    mandateStart: raw.dateDebutMandat ?? null,
    mandateEnd: raw.dateFinMandat ?? null,
    patrimoineEstimate: raw.patrimoineValeurBrute ?? null,
    interests: (raw.interets ?? []).map((i) => ({
      type: i.typeInteret,
      label: i.libelle ?? '',
      sector: i.secteurActivite,
      company: i.denomination,
      role: i.qualite,
      sharePercentage: i.pourcentageCapital,
      annualIncome: i.remunerationAnnuelle,
    })),
    declarationType: raw.declarationType ?? null,
    declaredAt: raw.dateDepot ?? null,
    rawData: raw,
  }
}
