import ky, { type KyInstance } from 'ky'

const BASE_URL = 'https://data.assemblee-nationale.fr/api/v2'

/**
 * Rate-limited HTTP client for the Assemblée Nationale open data API.
 * The AN API has no authentication requirement for public data,
 * but imposes rate limits — we add a delay between requests.
 */
export function createAnClient(): KyInstance {
  return ky.create({
    prefixUrl: BASE_URL,
    timeout: 30_000,
    retry: {
      limit: 3,
      methods: ['get'],
      statusCodes: [429, 500, 502, 503, 504],
      backoffLimit: 10_000,
    },
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource; contact@agora.fr)',
    },
  })
}

/** Bulk data download client — for ZIP/JSON dumps from data.assemblee-nationale.fr */
export function createAnBulkClient(): KyInstance {
  return ky.create({
    prefixUrl: 'https://data.assemblee-nationale.fr',
    timeout: 120_000,
    retry: { limit: 2, methods: ['get'] },
    headers: {
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource; contact@agora.fr)',
    },
  })
}
