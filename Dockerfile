# Multi-stage build for small, secure runtime
FROM node:20-slim AS builder
WORKDIR /app

# Install dependencies (including dev for build)
COPY package.json package-lock.json* ./
RUN npm install

# Copy sources and build
COPY . .
RUN npm run build

# Final minimal runtime image
FROM node:20-slim
WORKDIR /app

# Puppeteer/Chromium runtime deps
RUN apt-get update; apt-get install -y --no-install-recommends \
  ca-certificates fonts-liberation libnss3 libxss1 libatk1.0-0 libatk-bridge2.0-0 \
  libcups2 libxcomposite1 libxrandr2 libgbm1 libasound2 libpangocairo-1.0-0 \
  libxdamage1 libxkbcommon0 wget; rm -rf /var/lib/apt/lists/*

# Install only production dependencies
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy compiled app
COPY --from=builder /app/dist ./dist

ENV PORT=3000
EXPOSE 3000

CMD ["node", "dist/server.js"]
