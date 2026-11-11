# ============================================================================
# FinancialCalcPro - Multi-stage Dockerfile
# Node 22 Alpine, Vite client build + esbuild server bundle
# ============================================================================

# ---------- Stage 1: Dependencies ----------
FROM node:22-alpine AS deps
WORKDIR /app

# Install build deps for native modules (bcrypt, sharp)
RUN apk add --no-cache python3 make g++ libc6-compat

COPY package.json package-lock.json .npmrc ./
RUN npm ci --prefer-offline --no-audit

# ---------- Stage 2: Build ----------
FROM node:22-alpine AS build
WORKDIR /app

RUN apk add --no-cache python3 make g++ libc6-compat

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV VITE_API_URL=/api

# Build client (Vite → dist/public) + server (esbuild → dist/index.js)
RUN npm run build

# Prune dev dependencies for production image
RUN npm prune --omit=dev

# ---------- Stage 3: Runtime ----------
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5555
ENV HOST=0.0.0.0

# Install only runtime system deps
RUN apk add --no-cache libc6-compat tini

# Copy built artifacts
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
USER nodejs

EXPOSE 5555

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:5555/health', r => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

# tini: proper signal handling for PID 1
ENTRYPOINT ["/sbin/tini", "--"]

CMD ["node", "dist/index.js"]
