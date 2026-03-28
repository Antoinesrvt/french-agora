import ky, { type KyInstance } from 'ky'

const TOKEN_URL = 'https://oauth.piste.gouv.fr/api/oauth/token'
const API_URL = 'https://api.piste.gouv.fr/dila/legifrance/lf-engine-app'

interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

/**
 * Legifrance PISTE API client with OAuth2 client credentials flow.
 * Requires registration at piste.gouv.fr to get client_id + client_secret.
 */
export async function createLegifranceClient(): Promise<KyInstance> {
  const clientId = process.env['LEGIFRANCE_CLIENT_ID']
  const clientSecret = process.env['LEGIFRANCE_CLIENT_SECRET']

  if (!clientId || !clientSecret) {
    throw new Error(
      'LEGIFRANCE_CLIENT_ID and LEGIFRANCE_CLIENT_SECRET must be set. Register at piste.gouv.fr.',
    )
  }

  const tokenResponse = await ky
    .post(TOKEN_URL, {
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'openid',
      }),
    })
    .json<TokenResponse>()

  return ky.create({
    prefixUrl: API_URL,
    timeout: 30_000,
    retry: { limit: 3, methods: ['get', 'post'], backoffLimit: 8_000 },
    headers: {
      Authorization: `Bearer ${tokenResponse.access_token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  })
}
