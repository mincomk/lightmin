# Backend Dockerfile for Lightmin
# Multi-stage build for optimized production container

# Build stage
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install dependencies
RUN pnpm install

# Copy source code
COPY src/ ./src/
COPY tsconfig.json ./

# Build the application
RUN pnpm run build

# Production stage
FROM node:20-alpine AS production

# Install pnpm for production dependencies
RUN npm install -g pnpm

# Create app user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S lightmin -u 1001

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile && \
    pnpm store prune

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist

# Change ownership to app user
RUN chown -R lightmin:nodejs /app
USER lightmin

# Expose internal port
EXPOSE 3000

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "
    const http = require('http');
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/system/status',
        method: 'GET',
        timeout: 5000
    };
    const req = http.request(options, (res) => {
        process.exit(res.statusCode === 200 ? 0 : 1);
    });
    req.on('error', () => process.exit(1));
    req.on('timeout', () => process.exit(1));
    req.end();
    "

# Start the application
CMD ["node", "dist/index.js"]