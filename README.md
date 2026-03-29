# Agora

**Agora** is an open-source civic dashboard for French democracy. It aggregates public data from the National Assembly, Senate, HATVP, Legifrance, and data.gouv.fr to make government activity understandable and embeddable.

## What it does

| Module | What you see |
|--------|-------------|
| **Hémicycle** | Live vote results visualized on the Assembly floor |
| **Lois** | Legislative journey of every bill — stages, status, promulgation |
| **Partis** | Inter-party voting alliances (chord) + thematic positioning (radar) |
| **Budget** | State budget treemap by ministry — allocated vs executed CP |
| **Infrastructure** | Interactive map of national infrastructure projects |
| **Élus** | Deputy profiles — votes, HATVP patrimonial declarations, interests |
| **Circonscription** | Your local deputy + nearby contracts and infrastructure |
| **Marchés** | Public procurement contracts > 25 000 € from the DECP dataset |

Every route works as a standalone embeddable widget via `?embed=true`.

## Tech stack

- **Monorepo** — Turborepo + pnpm workspaces
- **Web** — Next.js 14 App Router (SSR, React Server Components)
- **UI** — HeroUI v2, Tailwind CSS
- **Charts** — Nivo (chord, radar, treemap, bar) + react-map-gl/MapLibre
- **Database** — PostgreSQL 16 + Drizzle ORM
- **Cache** — Redis 7
- **Workers** — node-cron scheduler (separate Docker container)
- **HTTP** — ky (browser + Node)

## Getting started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9
- Docker + Docker Compose

### Quick start (local dev)

```bash
# Clone and install
git clone https://github.com/your-org/agora.git
cd agora
pnpm install

# Start infrastructure (Postgres + Redis)
docker compose -f docker-compose.dev.yml up -d

# Copy and fill environment variables
cp .env.example .env

# Run DB migrations
pnpm db:migrate

# Start the web app
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Full Docker stack

```bash
cp .env.example .env
# Edit .env — set LEGIFRANCE_CLIENT_ID / LEGIFRANCE_CLIENT_SECRET
docker compose up --build
```

This starts Postgres, Redis, the Next.js web app, and the background sync workers.

## Environment variables

See `.env.example` for the full list. Required:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `LEGIFRANCE_CLIENT_ID` | PISTE API client ID (free, register at piste.gouv.fr) |
| `LEGIFRANCE_CLIENT_SECRET` | PISTE API client secret |

All other data sources are fully open and require no authentication.

## Monorepo structure

```
agora/
├── apps/
│   ├── web/          # Next.js frontend
│   └── workers/      # Cron sync jobs
├── packages/
│   ├── db/           # Drizzle schema + client
│   ├── ui/           # HeroUI theme + shared components
│   ├── config/       # Shared TS/ESLint configs
│   └── connectors/
│       ├── assemblee-nationale/
│       ├── senat/
│       ├── hatvp/
│       ├── legifrance/
│       ├── data-gouv/
│       └── geo/
```

## Data sources

| Source | Data | Refresh |
|--------|------|---------|
| data.assemblee-nationale.fr | Deputies, votes, dossiers | Every 30 min (votes), daily (deputies) |
| data.senat.fr | Senate dossiers | Daily 4am |
| hatvp.fr | Patrimonial declarations | Weekly Monday 5am |
| piste.gouv.fr (Legifrance) | Official texts, JO publications | Daily 4am |
| data.gouv.fr / DGFIP | Budget PLF/execution | Weekly |
| data.gouv.fr / DAJ (DECP) | Public procurement | Weekly |
| transport.data.gouv.fr | Infrastructure projects | Weekly |
| geo.api.gouv.fr | Communes, departments, regions | On demand |

## Embedding

Any page can be embedded in an iframe by appending `?embed=true`. The navigation and header are stripped, leaving only the data visualization.

```html
<iframe
  src="https://agora.example.com/hemicycle?embed=true"
  width="800"
  height="600"
  frameborder="0"
></iframe>
```

CSP headers allow `frame-ancestors *` on all routes.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
