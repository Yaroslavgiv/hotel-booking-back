FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache python3 make g++

# Копируем файлы зависимостей
COPY package*.json ./
COPY tsconfig.json ./

RUN npm ci

# Копируем исходный код
COPY . .

# Собираем TypeScript
RUN npm run build

RUN npm prune --omit=dev && npm cache clean --force

FROM node:20-alpine AS runtime

WORKDIR /app

RUN apk add --no-cache wget \
  && mkdir -p /app/data \
  && chown -R node:node /app

COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package*.json ./

USER node

# Открываем порт
EXPOSE 4001

# Запускаем приложение
CMD ["node", "dist/index.js"]
