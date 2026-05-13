# ============================================
# Frontend Dockerfile - Angular 21 + Nginx
# Multi-stage build: Node builds, Nginx serves
# ============================================

# --- Stage 1: Build ---
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files first (cached layer)
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build for production
RUN npm run build

# --- Stage 2: Serve with Nginx ---
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Remove default nginx content
RUN rm -rf ./*

# Copy built Angular app from stage 1
# Angular 21 with @angular/build outputs to dist/frontend/browser
COPY --from=build /app/dist/frontend/browser ./

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl -f http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
