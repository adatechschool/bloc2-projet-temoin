# Image du front : on construit les fichiers statiques, puis nginx les sert.
FROM node:22-alpine AS construction
WORKDIR /app
COPY package.json package-lock.json ./
COPY web/package.json web/
RUN npm ci --workspace web --include-workspace-root=false
COPY web/ web/
RUN npm run build --workspace web

FROM nginx:1.27-alpine
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /app/web/dist /usr/share/nginx/html
EXPOSE 80
