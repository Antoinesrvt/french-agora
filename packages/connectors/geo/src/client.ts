import ky, { type KyInstance } from 'ky'

export function createGeoClient(): KyInstance {
  return ky.create({
    prefixUrl: 'https://geo.api.gouv.fr',
    timeout: 15_000,
    retry: { limit: 3, methods: ['get'] },
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)',
    },
  })
}
