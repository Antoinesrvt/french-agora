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

/** DECP (Données Essentielles de la Commande Publique) row
 *
 * 2026+ monthly files: acheteur has only an SIRET id (no nom).
 * titulaires is an array of { titulaire: { id, typeIdentifiant } } wrapper objects
 * (no flat structure, no denominationSociale).
 * Legacy / annual files may use the flat shape with denominationSociale.
 */
export interface DecpContract {
  id: string
  acheteur: { id: string; nom?: string }
  titulaires: Array<{
    id?: string
    typeIdentifiant?: string
    denominationSociale?: string
    // 2026+ nested shape
    titulaire?: { id: string; typeIdentifiant?: string; denominationSociale?: string }
  }>
  montant: number
  nature: string
  procedure: string
  dateNotification: string
  dureeMois?: number
  objet?: string
  lieuExecution?: { code: string; typeCode: string; nom: string }
  codeCPV?: string
}

/** Budget PLF row — matches data.economie.gouv.fr PLF exports JSON format */
export interface BudgetRow {
  exercice: number
  loi: string
  typebudget?: string
  ministere: string
  libelle_ministere: string
  mission: string
  libelle_mission: string
  programme: string
  libelle_programme: string
  action?: string | null
  libelle_action?: string | null
  sous_action?: string | null
  libelle_sous_action?: string | null
  categorie?: string
  titre?: string
  autorisation_engagement: number
  credit_de_paiement: number
}
