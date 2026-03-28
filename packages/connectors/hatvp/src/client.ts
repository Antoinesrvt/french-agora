import ky, { type KyInstance } from 'ky'

const BASE_URL = 'https://opendata.hatvp.fr/api/v1'

export function createHatvpClient(): KyInstance {
  return ky.create({
    prefixUrl: BASE_URL,
    timeout: 30_000,
    retry: { limit: 3, methods: ['get'], backoffLimit: 8_000 },
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Agora-Civic-Dashboard/0.1 (opensource)',
    },
  })
}
