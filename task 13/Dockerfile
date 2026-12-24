FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS build-api
COPY backend/tsconfig.json ./backend/
COPY backend/src ./backend/src
RUN npm run build:api && npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM dependencies AS build-web
COPY vite.config.mjs ./
COPY frontend/index.html ./frontend/
COPY frontend/src ./frontend/src
RUN ./node_modules/.bin/vite build

FROM node:24-bookworm-slim AS api
LABEL org.opencontainers.image.source="https://github.com/Shadow-Coding241788/Full-Stack-Tasks"
WORKDIR /app
ENV NODE_ENV=production SHOP_HOST=0.0.0.0 PORT=3000 SHOP_DB=/data/shopease.sqlite
RUN mkdir /data && chown node:node /data
COPY --from=build-api /app/node_modules ./node_modules
COPY --from=build-api /app/backend/dist ./backend/dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=4s --start-period=10s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/shop/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node", "backend/dist/main.js"]

FROM nginxinc/nginx-unprivileged:stable-alpine AS web
LABEL org.opencontainers.image.source="https://github.com/Shadow-Coding241788/Full-Stack-Tasks"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build-web /app/frontend/dist/ /usr/share/nginx/html/
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=4s --start-period=10s --retries=5 \
  CMD wget -qO /dev/null http://127.0.0.1:8080/ && wget -qO /dev/null http://127.0.0.1:8080/api/shop/health || exit 1
