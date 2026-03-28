export interface LegiTextItem {
  id: string
  title: string
  nature: string
  dateTexte: string
  dateSignature?: string
  datePublication?: string
  nor?: string
  cid?: string
  origin?: string
}

export interface LegiSearchResponse {
  results: LegiTextItem[]
  totalResultNumber: number
  executionTime?: number
}

export interface JoPublication {
  id: string
  title: string
  dateParution: string
  nor?: string
  nature: string
  signatureDate?: string
  textUrl?: string
}
