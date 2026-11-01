# ---------- Stage 1: install dependencies (with the project's real package manager: Bun) ----------
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# ---------- Stage 2: production build (Nitro node-server preset -> .output/) ----------
FROM oven/bun:1 AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

# ---------- Stage 3: lightweight production runtime (Node.js 22, non-root) ----------
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Sakoo Cloud (یا هر پلتفرم دیگر) می‌تواند PORT را override کند؛ Nitro به‌صورت پیش‌فرض روی 0.0.0.0 گوش می‌دهد.
ENV PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
