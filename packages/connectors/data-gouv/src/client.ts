import ky, { type KyInstance } from 'ky'

export function createDataGouvClient(): KyInstance {
  return ky.create({
    prefixUrl: 'https://www.data.gouv.fr/api/1',
    timeout: 30_000,
    retry: { limit: 3, methods: ['get'], backoffLimit: 8_000 },
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)',
    },
  })
}

/** Direct file download client for bulk CSVs/JSONs hosted on static.data.gouv.fr */
export function createDataGouvStaticClient(): KyInstance {
  return ky.create({
    timeout: 120_000,
    retry: { limit: 2, methods: ['get'] },
    headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
  })
}
