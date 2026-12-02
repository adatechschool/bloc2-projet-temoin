# Image de l'API, en deux étapes.
# Étape 1 : on compile le TypeScript avec toutes les dépendances (dont celles de développement).
FROM node:22-alpine AS construction
WORKDIR /app
COPY package.json package-lock.json ./
COPY api/package.json api/
RUN npm ci --workspace api --include-workspace-root=false
COPY api/ api/
RUN npm run build --workspace api

# Étape 2 : l'image finale ne garde que le JavaScript compilé et les dépendances de production.
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY api/package.json api/
RUN npm ci --workspace api --include-workspace-root=false --omit=dev && npm cache clean --force
COPY --from=construction /app/api/dist api/dist
COPY api/db api/db
WORKDIR /app/api
# On ne lance jamais l'application en administrateur (root).
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD wget -qO- http://localhost:3000/sante || exit 1
# Au démarrage : on applique les migrations en attente, puis on lance l'API.
CMD ["sh", "-c", "node dist/db/migrer.js && node dist/server.js"]
