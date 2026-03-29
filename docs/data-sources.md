# Data Sources

All data sources used by Agora are public and free. Only Legifrance (PISTE API) requires registration for a free API key.

## Assemblée Nationale

- **Base URL**: `https://data.assemblee-nationale.fr/api/v2`
- **Bulk export**: `https://data.assemblee-nationale.fr/static/...` (large JSON dumps)
- **Auth**: None
- **Connector**: `packages/connectors/assemblee-nationale`
- **Data**: Deputies (ActiveGouv), scrutins (votes), dossiers législatifs
- **Refresh**: Deputies daily 3am, votes every 30 min, laws daily 4am

### Notes
The AN API returns bulk JSON dumps rather than paginated REST endpoints. The connector uses `createAnBulkClient()` with a 120s timeout for large file downloads.

## Sénat

- **Base URL**: `https://data.senat.fr/api/v1`
- **Auth**: None
- **Connector**: `packages/connectors/senat`
- **Data**: Senate legislative dossiers
- **Refresh**: Daily 4am (merged with AN dossiers in `laws` table)

## HATVP (Haute Autorité pour la Transparence de la Vie Publique)

- **Base URL**: `https://opendata.hatvp.fr/api/v1`
- **Auth**: None
- **Connector**: `packages/connectors/hatvp`
- **Data**: Patrimonial and interest declarations from public officials
- **Refresh**: Weekly Monday 5am
- **Pagination**: Auto-paginating with PAGE_SIZE=100

## Legifrance / PISTE

- **Auth URL**: `https://oauth.piste.gouv.fr/api/oauth/token`
- **API URL**: `https://api.piste.gouv.fr/dila/legifrance/lf-engine-app`
- **Auth**: OAuth2 client_credentials — register at [piste.gouv.fr](https://piste.gouv.fr)
- **Connector**: `packages/connectors/legifrance`
- **Data**: Official texts, JO publications, consolidated law texts
- **Refresh**: Daily 4am

Set `LEGIFRANCE_CLIENT_ID` and `LEGIFRANCE_CLIENT_SECRET` in `.env`.

## data.gouv.fr — Budget (DGFIP)

- **Dataset**: PLF/execution budget data from DGFIP
- **Auth**: None
- **Connector**: `packages/connectors/data-gouv` (`src/endpoints/budget.ts`)
- **Data**: Budget lines by ministry/mission/program — AE/CP allocated and executed
- **Refresh**: Weekly

## data.gouv.fr — DECP (Marchés publics)

- **Dataset**: Données essentielles de la commande publique
- **Auth**: None  
- **Connector**: `packages/connectors/data-gouv` (`src/endpoints/procurement.ts`)
- **Data**: Public procurement contracts > 25 000 €
- **Refresh**: Weekly

## transport.data.gouv.fr — Infrastructure

- **Auth**: None
- **Connector**: Data loaded via sync job
- **Data**: Infrastructure projects (rail, road, energy, digital, housing, water)
- **Refresh**: Weekly

## geo.api.gouv.fr

- **Base URL**: `https://geo.api.gouv.fr`
- **Auth**: None
- **Connector**: `packages/connectors/geo`
- **Data**: Communes, departments, regions — on-demand (no bulk sync)

## Rate limits

All public APIs above have generous or no rate limits. The sync workers include exponential backoff via `ky`'s retry configuration. If a sync fails, it logs the error and continues — it will retry on the next scheduled run.
