# syntax=docker/dockerfile:1

# Versions kept in sync with package.json (`packageManager`, `engines.node`) by Renovate,
# through the `customManagers:dockerfileVersions` preset (see renovate.json).
# renovate: datasource=npm depName=pnpm
ARG PNPM_VERSION=12.29.0

FROM ghcr.io/pnpm/pnpm:${PNPM_VERSION} AS base
# renovate: datasource=node-version depName=node
ARG NODE_VERSION=26.15.1
RUN pnpm runtime set node ${NODE_VERSION} -g
WORKDIR /app

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml /app/
COPY patches/ /app/patches/
RUN pnpm fetch
COPY . /app
RUN pnpm install --offline --frozen-lockfile
RUN pnpm --filter docs-app build

#------------------------------------------------------
FROM nginx:1.31.10-alpine AS run

COPY ember/docs-app/nginx.conf /etc/nginx/docs-app.conf

COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
    listen 80;
    gzip on;
    include /etc/nginx/docs-app.conf;
}
EOF

COPY --from=build /app/ember/docs-app/dist /app/dist
