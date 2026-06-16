# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copier package files
COPY package*.json ./

# Installer dépendances
RUN npm ci

# Copier le code source
COPY . .

# Build production
RUN npm run build

# Production stage avec Nginx
FROM nginx:alpine

# Copier le build dans Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copier configuration Nginx personnalisée pour React Router
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exposer le port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
