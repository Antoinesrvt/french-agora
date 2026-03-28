export interface SenatDossier {
  id: string
  titre: string
  statut?: string
  dateDepot?: string
  dateAdoption?: string
  navette?: SenatNavette[]
  rapporteurs?: string[]
}

export interface SenatNavette {
  chambre: 'AN' | 'Senat' | 'CMP'
  lecture: string
  date?: string
  resultat?: string
}

export interface SenatScrutin {
  id: string
  date: string
  objet: string
  resultat: string
  pour: number
  contre: number
  abstentions: number
  nonVotants: number
}
