# renovate datasource=node-version depName=node

FROM ghcr.io/pnpm/pnpm:12.26.0 AS base
RUN pnpm runtime set node 26.14.0 -g
WORKDIR /app

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml /app/
COPY patches/ /app/patches/
RUN pnpm fetch
COPY . /app
RUN pnpm install --offline --frozen-lockfile
RUN pnpm --filter docs-app build

#------------------------------------------------------
FROM nginx:1.28.0-alpine AS run

COPY ember/docs-app/nginx.conf /etc/nginx/docs-app.conf

COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 80;
    gzip on;
    include /etc/nginx/docs-app.conf;
}
EOF

COPY --from=build /app/ember/docs-app/dist /app/dist
