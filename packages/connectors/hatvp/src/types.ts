/** Raw types from opendata.hatvp.fr */

export interface HatvpRawDeclaration {
  id: string
  prenom: string
  nom: string
  fonction?: string
  dateDebutMandat?: string
  dateFinMandat?: string
  declarationType?: string
  dateDepot?: string
  patrimoineValeurBrute?: number
  interets?: HatvpRawInteret[]
}

export interface HatvpRawInteret {
  typeInteret: string
  libelle?: string
  secteurActivite?: string
  denomination?: string
  qualite?: string
  pourcentageCapital?: number
  remunerationAnnuelle?: number
}

export interface HatvpPagedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    perPage: number
  }
}

/** Normalized */
export interface NormalizedHatvpDeclaration {
  id: string
  firstName: string
  lastName: string
  position: string | null
  mandateStart: string | null
  mandateEnd: string | null
  patrimoineEstimate: number | null
  interests: NormalizedInterest[]
  declarationType: string | null
  declaredAt: string | null
  /** AN deputy ID (e.g. "PA841729") — linked from id_origine in HATVP CSV */
  deputyId: string | null
  rawData: Record<string, unknown>
}

export interface NormalizedInterest {
  type: string
  label: string
  sector?: string
  company?: string
  role?: string
  sharePercentage?: number
  annualIncome?: number
}
