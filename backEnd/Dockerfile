# Backend Dockerfile
FROM node:18-alpine

WORKDIR /app

# copy package files and install dependencies
COPY package*.json ./
RUN npm ci --only=production

# copy source
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "server.js"]
