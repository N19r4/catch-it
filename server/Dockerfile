
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --only-production

COPY server.js ./
COPY game.js ./game/

EXPOSE 8080

CMD ["node", "server.js"]