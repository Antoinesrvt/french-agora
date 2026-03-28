FROM node:20-alpine AS base
RUN corepack enable pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/config/package.json ./packages/config/
COPY packages/db/package.json ./packages/db/
COPY packages/ui/package.json ./packages/ui/
COPY packages/connectors/assemblee-nationale/package.json ./packages/connectors/assemblee-nationale/
COPY packages/connectors/senat/package.json ./packages/connectors/senat/
COPY packages/connectors/hatvp/package.json ./packages/connectors/hatvp/
COPY packages/connectors/data-gouv/package.json ./packages/connectors/data-gouv/
COPY packages/connectors/legifrance/package.json ./packages/connectors/legifrance/
COPY packages/connectors/geo/package.json ./packages/connectors/geo/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages ./packages
COPY . .
RUN pnpm --filter @agora/db build
RUN pnpm --filter @agora/ui build
RUN pnpm --filter @agora/web build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/apps/web/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "apps/web/server.js"]
