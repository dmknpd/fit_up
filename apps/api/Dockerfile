FROM node:24-bookworm-slim AS build

WORKDIR /workspace

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY libs/graphql-schema/package.json libs/graphql-schema/package.json

RUN npm ci

COPY . .

# Prisma 7 resolves datasource.url eagerly, even for `generate` (no connection is made)
ENV DIRECT_URL='postgresql://placeholder:placeholder@localhost:5432/placeholder'

RUN npm exec nx run @org/api:prune --output-style=stream

FROM node:24-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /workspace/apps/api/dist/package.json ./package.json
COPY --from=build /workspace/apps/api/dist/package-lock.json ./package-lock.json
COPY --from=build /workspace/apps/api/dist/workspace_modules ./workspace_modules

RUN npm install --omit=dev --no-audit --no-fund

COPY --from=build /workspace/apps/api/dist/main.js* ./

EXPOSE 3000

CMD ["node", "main.js"]
