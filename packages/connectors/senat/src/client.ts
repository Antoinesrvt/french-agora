import ky, { type KyInstance } from 'ky'

export function createSenatClient(): KyInstance {
  return ky.create({
    prefixUrl: 'https://data.senat.fr/api',
    timeout: 30_000,
    retry: { limit: 3, methods: ['get'], backoffLimit: 8_000 },
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)',
    },
  })
}

export function createSenatBulkClient(): KyInstance {
  return ky.create({
    prefixUrl: 'https://data.senat.fr',
    timeout: 120_000,
    retry: { limit: 2, methods: ['get'] },
    headers: { 'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)' },
  })
}
