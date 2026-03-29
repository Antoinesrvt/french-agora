# Agora — Claude Code Guidelines

This file is read automatically by Claude Code. Follow every rule here strictly.

## Project overview

Agora is a French civic dashboard monorepo. See README.md for the full picture.

Key directories:

- `apps/web` — Next.js 14 App Router frontend
- `apps/workers` — node-cron background sync jobs
- `packages/db` — Drizzle ORM schema + client (single source of truth for data shape)
- `packages/ui` — HeroUI theme tokens + shared UI components
- `packages/connectors/*` — one package per external API

## Non-negotiable rules

### 1. Colors — NEVER use raw hex in components

The ONLY place raw hex values live is `packages/ui/src/theme/colors.ts`.

In components, use exclusively:
- HeroUI `color` prop: `color="primary"`, `color="danger"`, `color="success"`, `color="warning"`
- `PALETTE.*` tokens from `@agora/ui` (already mapped from the hex in `colors.ts`)
- CSS custom properties: `var(--france-blue)`, `var(--france-white)`, `var(--france-red)`

**Bad:**
```tsx
<div style={{ backgroundColor: '#002395' }} />
<Chip style={{ color: '#ED2939' }} />
```

**Good:**
```tsx
<div style={{ backgroundColor: 'var(--france-blue)' }} />
<Chip color="danger" />
```

### 2. UI — ALWAYS use HeroUI, never build from scratch

Every primitive must be a HeroUI component or a thin wrapper around one.
Never build custom buttons, modals, chips, avatars, tables, or cards from scratch.

**Bad:** `<button className="rounded-lg bg-primary px-4 py-2">...</button>`
**Good:** `<Button color="primary">...</Button>`

Existing wrapper components in `packages/ui/src/components/`:
- `VoteBadge` — wraps `Chip` for vote positions
- `DataBadge` — wraps `Chip variant="bordered"`
- `TricolorBar` — the ONLY component allowed to reference French flag colors directly
- `EmbedShell` — page shell that strips nav when `naked={true}`
- `ModuleCard` — wraps HeroUI `Card`

### 3. Chart components — always `'use client'`

Nivo and react-map-gl are client-only. All chart components in `apps/web/components/charts/` must have `'use client'` as the first line.
Server components fetch data and pass it as props to chart components.

### 4. Database — Drizzle only, no raw SQL strings except aggregates

Use Drizzle query builder for all queries. Raw `sql` template literals are acceptable only for aggregate functions (`COUNT(*) FILTER`, `SUM(...)`, `ILIKE` on complex expressions) where Drizzle's type-safe API is insufficient.

Never use `db.execute(sql`SELECT *...`)` for simple CRUD — always use the query builder.

### 5. iFrame embed support

Every `page.tsx` must:
1. Accept `searchParams: Promise<{ embed?: string; ... }>`
2. Derive `const isEmbed = embed === 'true'`
3. Wrap content in `<EmbedShell naked={isEmbed}>`

Do not add conditional renders that break in embed mode.

### 6. Single source of truth

| Concern | Single source |
|---------|--------------|
| Raw hex colors | `packages/ui/src/theme/colors.ts` |
| HeroUI theme config | `packages/ui/src/theme/heroui.ts` |
| CSS custom properties | `apps/web/app/globals.css` |
| Nivo chart theme | `apps/web/lib/nivo-theme.ts` |
| DB schema | `packages/db/src/schema/` |
| DB client | `packages/db/src/client.ts` |
| External API clients | `packages/connectors/*/src/client.ts` |

### 7. Server components fetch, client components render

- `app/**/page.tsx` → always a server component (async, fetches data)
- `components/charts/*.tsx` → always client components (`'use client'`)
- `components/ui/*.tsx` → server-safe HeroUI wrappers (no hooks unless needed)

## Common commands

```bash
pnpm dev                # start all apps in dev mode
pnpm build              # build all apps
pnpm lint               # lint everything
pnpm typecheck          # type-check everything
pnpm db:generate        # generate Drizzle migrations from schema changes
pnpm db:migrate         # run pending migrations
```

## Adding a new module

1. Add DB schema in `packages/db/src/schema/` + export from `index.ts`
2. Run `pnpm db:generate && pnpm db:migrate`
3. Add connector in `packages/connectors/<source>/src/endpoints/`
4. Add sync job in `apps/workers/src/jobs/`
5. Register job in `apps/workers/src/scheduler.ts`
6. Add query functions in `apps/web/lib/queries/`
7. Add chart component in `apps/web/components/charts/` (client)
8. Add page in `apps/web/app/<module>/page.tsx` (server)
9. Add nav link in `apps/web/components/Nav.tsx`
10. Add module card on homepage `apps/web/app/page.tsx`

## Package naming

All internal packages use the `@agora/` scope:
- `@agora/db`
- `@agora/ui`
- `@agora/config` (tsconfig sub-exports: `@agora/config/tsconfig/base`, etc.)
- `@agora/connector-an` (assemblee-nationale)
- `@agora/connector-senat`
- `@agora/connector-hatvp`
- `@agora/connector-legifrance`
- `@agora/connector-datagouv`
- `@agora/connector-geo`
