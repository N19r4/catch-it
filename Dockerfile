FROM node:18-alpine

WORKDIR /app

# Copy package.json and install dependencies
COPY server/package*.json ./
RUN npm ci --only=production

# Copy server directory and src directory to preserve structure
# This way server.js can use ../src/game/game.js just like locally
COPY server ./server
COPY src ./src

# Cloud Run wymaga expose portu
EXPOSE 8080
# PORT is automatically set by Cloud Run, no need to set it here

# Start server from server directory (matches local structure)
WORKDIR /app/server
CMD ["node", "server.js"]
