export interface Commune {
  code: string
  nom: string
  codeDepartement: string
  codeRegion: string
  codesPostaux: string[]
  population?: number
  centre?: { type: 'Point'; coordinates: [number, number] }
  contour?: GeoJsonGeometry
}

export interface Departement {
  code: string
  nom: string
  codeRegion: string
}

export interface Region {
  code: string
  nom: string
}

export interface Circonscription {
  code: string
  numDepartement: string
  numCirconscription: string
  nom?: string
  geometry?: GeoJsonGeometry
}

export interface GeoJsonGeometry {
  type: string
  coordinates: unknown
}

export interface InseeIndicators {
  code: string
  revenuMedian?: number
  tauxChomage?: number
  population?: number
  densitePopulation?: number
}
