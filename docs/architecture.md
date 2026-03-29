# Architecture

## High-level overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser / iframe                      │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────────┐
│              apps/web  (Next.js 14 App Router)               │
│                                                              │
│  Server Components ──► lib/queries/* ──► @agora/db           │
│  Client Components (charts, maps)                            │
│  EmbedShell — ?embed=true strips nav                         │
└──────────────┬──────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────┐
│                     PostgreSQL 16                             │
│   deputies · scrutins · laws · hatvp · budget · infra · ...  │
└──────────────┬──────────────────────────────────────────────┘
               │ read/write
┌──────────────▼──────────────────────────────────────────────┐
│              apps/workers  (node-cron scheduler)              │
│                                                              │
│  sync-deputies  (daily 3am)                                  │
│  sync-votes     (every 30 min)                               │
│  sync-laws      (daily 4am)                                  │
│  sync-hatvp     (weekly Mon 5am)                             │
│                                                              │
│  packages/connectors/* ──► External APIs                     │
└─────────────────────────────────────────────────────────────┘
```

## Package dependency graph

```
apps/web
  └── @agora/db
  └── @agora/ui
  └── @agora/config

apps/workers
  └── @agora/db
  └── @agora/connector-an
  └── @agora/connector-senat
  └── @agora/connector-hatvp
  └── @agora/connector-legifrance
  └── @agora/connector-datagouv
  └── @agora/connector-geo

packages/ui
  └── @agora/config

packages/db
  └── @agora/config
```

## Data flow

### Sync (write path)

```
External API → connector (fetch + normalize) → sync job (upsert) → PostgreSQL
```

- Workers run in a separate Docker container so they never block the web server.
- All upserts use `onConflictDoUpdate` / `onConflictDoNothing` — idempotent by design.
- Workers log structured JSON: `{ ts, level, job, message, meta }`.

### Web (read path)

```
Browser → Next.js Server Component → lib/queries/* → PostgreSQL → JSX → Browser
```

- Server components fetch data directly from DB (no REST layer for internal queries).
- Chart components are client components — server components pass serialized data as props.
- Redis is available for caching heavy aggregation queries (not yet wired — add `@agora/cache` package if needed).

## Database schema overview

| Table | Key columns |
|-------|-------------|
| `parliamentary_groups` | id, slug, name, short_name, color, is_active |
| `deputies` | id, slug, first_name, last_name, group_id FK, constituency_code, photo_url, legislature |
| `scrutins` | id, date, title, result, vote_counts jsonb |
| `deputy_votes` | scrutin_id, deputy_id, position (for/against/abstention/missing/excused) |
| `laws` | id, slug, title, short_title, status, origin_chamber, deposited_at, promulgated_at |
| `law_stages` | law_id FK, chamber, stage_type, date |
| `hatvp_declarations` | id, deputy_id, first_name, last_name, declared_at, patrimoine_estimate, interests jsonb |
| `budget_lines` | year, ministry, mission, program, allocated_ae, allocated_cp, executed_ae, executed_cp |
| `infrastructure_projects` | id, name, type, status, lat, lng, region, budget_allocated |
| `procurement_contracts` | id, buyer_name, buyer_siret, supplier_name, supplier_siret, amount, award_date, region |

## iFrame embedding

Every route sets:

```
Content-Security-Policy: frame-ancestors *
X-Frame-Options: ALLOWALL
```

Pages accept `?embed=true` which passes `naked={true}` to `<EmbedShell>`, removing the top navigation bar and showing only the module content.

## Color system

```
packages/ui/src/theme/colors.ts   ← ONLY place with raw hex
         │
         ├── FRANCE_COLORS         (blue, white, red)
         └── PALETTE               (semantic tokens)
                  │
         ┌────────┴──────────┐
         │                   │
packages/ui/src/theme/heroui.ts   apps/web/app/globals.css
(HeroUI plugin config)            (--france-* CSS vars)
         │                   │
   HeroUI color props         style={{ backgroundColor: 'var(--france-blue)' }}
```
