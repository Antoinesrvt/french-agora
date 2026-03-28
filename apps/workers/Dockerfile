FROM node:20-alpine AS base
RUN corepack enable pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/config/package.json ./packages/config/
COPY packages/db/package.json ./packages/db/
COPY packages/connectors/assemblee-nationale/package.json ./packages/connectors/assemblee-nationale/
COPY packages/connectors/senat/package.json ./packages/connectors/senat/
COPY packages/connectors/hatvp/package.json ./packages/connectors/hatvp/
COPY packages/connectors/data-gouv/package.json ./packages/connectors/data-gouv/
COPY packages/connectors/legifrance/package.json ./packages/connectors/legifrance/
COPY packages/connectors/geo/package.json ./packages/connectors/geo/
COPY apps/workers/package.json ./apps/workers/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages ./packages
COPY . .
RUN pnpm --filter @agora/db build
RUN pnpm --filter @agora/workers build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 worker
COPY --from=builder --chown=worker:nodejs /app/apps/workers/dist ./dist
COPY --from=builder --chown=worker:nodejs /app/node_modules ./node_modules
USER worker
CMD ["node", "dist/index.js"]
