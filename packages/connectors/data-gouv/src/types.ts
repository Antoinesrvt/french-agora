/** data.gouv.fr API response types */

export interface DataGouvDataset {
  id: string
  title: string
  slug: string
  description: string
  resources: DataGouvResource[]
  tags: string[]
  frequency: string
  last_modified: string
}

export interface DataGouvResource {
  id: string
  title: string
  url: string
  format: string
  filesize: number | null
  last_modified: string
  mime: string | null
}

/** DECP (Données Essentielles de la Commande Publique) row */
export interface DecpContract {
  id: string
  acheteur: { id: string; nom: string }
  titulaires: Array<{ id: string; typeIdentifiant: string; denominationSociale: string }>
  montant: number
  nature: string
  procedure: string
  dateNotification: string
  dureeMois?: number
  objet?: string
  lieuExecution?: { code: string; typeCode: string; nom: string }
  codeCPV?: string
}

/** Budget PLF/LFI row */
export interface BudgetRow {
  annee: number
  codeMission: string
  libelleMission: string
  codePrograme: string
  libellePrograme: string
  codeAction?: string
  libelleAction?: string
  aeVotee: number
  cpVotee: number
  aeExecutee?: number
  cpExecutee?: number
  codMinistere: string
  libelleMinistere: string
}
