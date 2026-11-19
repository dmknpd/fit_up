FROM node:24-bookworm-slim AS build

WORKDIR /workspace

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY libs/graphql-schema/package.json libs/graphql-schema/package.json

RUN npm ci

COPY . .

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
