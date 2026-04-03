/** Raw API types from data.assemblee-nationale.fr */

export interface AnDeputy {
  uid: string
  etatCivil: {
    ident: {
      prenom: string
      nom: string
    }
    infoNaissance: {
      dateNais: string
      villeNais?: string
      paysNais?: string
    }
  }
  profession?: {
    libelleCourant?: string
  }
  mandats?: {
    mandat: AnMandat | AnMandat[]
  }
}

export interface AnMandat {
  uid: string
  typeOrgane: string
  legislature?: string
  startDate?: string
  dateFin?: string
  organes?: {
    organeRef: string | string[]
  }
  infosQualite?: {
    codeQualite?: string
    libQualite?: string
  }
  election?: {
    lieu?: {
      numDpt?: string
      numCirco?: string
      region?: string
      departement?: string
      nomCirco?: string
    }
  }
}

export interface AnGroup {
  uid: string
  codeType: string
  libelle: string
  libelleAbrev: string
  couleurAssociee?: string
  viMoDe?: {
    dateDebut?: string
    dateFin?: string
  }
}

export interface AnScrutin {
  uid: string
  sessionRef: string
  seanceRef?: string
  dateScrutin: string
  typeVote: {
    codeTypeVote: string
    libelleTypeVote: string
    typeMajorite?: string
  }
  sort: {
    code: string
    libelle: string
  }
  titre: string
  syntheseVote: {
    nombreVotants: number
    suffragesExprimes: number
    nbrSuffragesRequis: number
    pour: AnVoteCount
    contre: AnVoteCount
    abstentions: AnVoteCount
    nonVotants: AnVoteCount
  }
  ventilationVotes?: {
    organe: AnOrganeVote | AnOrganeVote[]
  }
}

export interface AnVoteCount {
  nombrePour?: number
  nombreContre?: number
  nombreAbstentions?: number
  nombre?: number
}

export interface AnOrganeVote {
  organeRef: string
  groupVote: {
    pour: { votant: AnVotant | AnVotant[] }
    contre: { votant: AnVotant | AnVotant[] }
    abstentions: { votant: AnVotant | AnVotant[] }
    nonVotants?: { votant: AnVotant | AnVotant[] }
  }
}

export interface AnVotant {
  acteurRef: string
  mandatRef: string
  parDelegation?: string
}

export interface AnDossier {
  uid: string
  legislature?: string
  titre: string
  titreChemin?: string
  senatChemin?: string
  cycleDeVie?: {
    chrono?: {
      dateCreation?: string
      dateDepot?: string
    }
    etatAvancement?: string
    initiative?: string
  }
  actesLegislatifs?: {
    acteLegislatif: AnActeLegislatif | AnActeLegislatif[]
  }
}

export interface AnActeLegislatif {
  uid: string
  codeActe: string
  libelleActe?: {
    nomLong?: string
    nomCourt?: string
  }
  xsiType?: string
  dateActe?: string
  organeRef?: string
}

/** Normalized types for internal use */
export interface NormalizedDeputy {
  id: string
  firstName: string
  lastName: string
  birthDate: string | null
  groupId: string | null
  constituencyCode: string | null
  constituencyLabel: string | null
  department: string | null
  region: string | null
  photoUrl: string | null
  legislature: string | null
  rawData: AnDeputy
}

export interface NormalizedScrutin {
  id: string
  date: string
  title: string
  result: 'adopted' | 'rejected' | 'unknown'
  forCount: number
  againstCount: number
  abstentionCount: number
  missingCount: number
  deputyVotes: Array<{ deputyId: string; position: 'for' | 'against' | 'abstention' | 'missing' }>
  rawData: AnScrutin
}
