FROM node:26.14.0

WORKDIR /app

# Installe la version de pnpm définie par le champ "packageManager" du package.json
COPY package.json ./
RUN npm install -g "$(node -p "require('./package.json').packageManager.split('+')[0]")"

COPY . .

RUN pnpm install --frozen-lockfile
