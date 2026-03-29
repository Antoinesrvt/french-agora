# Contributing to Agora

Thank you for your interest in contributing! This document covers how to set up your environment, the conventions to follow, and how to submit changes.

## Development setup

```bash
git clone https://github.com/your-org/agora.git
cd agora
pnpm install
docker compose -f docker-compose.dev.yml up -d
cp .env.example .env
pnpm db:migrate
pnpm dev
```

## Branch naming

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feat/<scope>` | `feat/budget-sankey` |
| Fix | `fix/<scope>` | `fix/hemicycle-layout` |
| Chore | `chore/<scope>` | `chore/update-heroui` |
| Docs | `docs/<scope>` | `docs/embed-guide` |

## Commit messages

Follow Conventional Commits:

```
feat(hemicycle): add per-group color mode toggle
fix(votes): handle missing scrutin date gracefully
chore(deps): upgrade nivo to 0.87
```

## Code conventions

Read `CLAUDE.md` for the full set of rules. The most important ones:

1. **No raw hex colors in components** — use HeroUI `color` props or `PALETTE.*` tokens
2. **No custom primitives** — always wrap HeroUI components
3. **Chart components are always `'use client'`** — server components pass data as props
4. **All pages support `?embed=true`** — wrap in `<EmbedShell naked={isEmbed}>`

## Adding a data source

1. Create `packages/connectors/<source>/` with:
   - `src/client.ts` — HTTP client (use `ky`)
   - `src/types.ts` — raw API types + normalized output types
   - `src/endpoints/<resource>.ts` — fetch functions
   - `package.json`, `tsconfig.json`
2. Add DB schema in `packages/db/src/schema/`
3. Add sync job in `apps/workers/src/jobs/`
4. Register in `apps/workers/src/scheduler.ts`

## Adding a UI module

Follow the steps in `CLAUDE.md` → "Adding a new module".

## Pull request checklist

- [ ] `pnpm lint` passes
- [ ] `pnpm typecheck` passes
- [ ] New pages support `?embed=true`
- [ ] No raw hex colors in components
- [ ] Chart components have `'use client'`
- [ ] New DB columns have migrations (`pnpm db:generate`)
- [ ] Public APIs: confirm no auth key is required or document in `.env.example`

## Questions

Open an issue or start a discussion on GitHub.
