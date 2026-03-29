FROM node:20-alpine AS deps
RUN corepack enable pnpm
WORKDIR /app

# Copy workspace manifests for dependency layer caching
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/config/package.json           ./packages/config/
COPY packages/db/package.json               ./packages/db/
COPY packages/connectors/assemblee-nationale/package.json ./packages/connectors/assemblee-nationale/
COPY packages/connectors/senat/package.json             ./packages/connectors/senat/
COPY packages/connectors/hatvp/package.json             ./packages/connectors/hatvp/
COPY packages/connectors/data-gouv/package.json         ./packages/connectors/data-gouv/
COPY packages/connectors/legifrance/package.json        ./packages/connectors/legifrance/
COPY packages/connectors/geo/package.json               ./packages/connectors/geo/
COPY apps/workers/package.json ./apps/workers/

RUN pnpm install --frozen-lockfile

# ── Runtime image ─────────────────────────────────────────────────────────────
# tsx handles TypeScript at runtime — no compilation step needed for workers.
FROM node:20-alpine AS runner
RUN corepack enable pnpm
WORKDIR /app

ENV NODE_ENV=production

# workspace config + node_modules + all package sources
COPY package.json pnpm-workspace.yaml ./
COPY --from=deps /app/node_modules ./node_modules
COPY packages/ ./packages/
COPY apps/workers/ ./apps/workers/

RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 worker
USER worker

# On startup:
#   1. cd into packages/db and run Drizzle migrations (idempotent, safe on every start)
#   2. Return to /app and start the worker scheduler with tsx
CMD ["sh", "-c", \
  "cd packages/db && ../../node_modules/.bin/drizzle-kit migrate && cd /app && node_modules/.bin/tsx apps/workers/src/index.ts"]
