# ============================================================
# Etap 1: budowanie aplikacji React (Vite + Node.js)
# ============================================================
FROM node:22-alpine AS builder
WORKDIR /app

# Najpierw kopiujemy tylko pliki package*.json, aby Docker mógł
# zbuforować warstwę z zależnościami npm.
COPY package*.json ./
RUN npm ci

# Kopiujemy resztę plików frontendu i budujemy statyczną wersję.
COPY . .
RUN npm run build

# ============================================================
# Etap 2: serwowanie zbudowanych plików (Nginx)
# ============================================================
FROM nginx:alpine

# Konfiguracja Nginx z obsługą routingu SPA.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Zbudowane pliki trafiają do katalogu publicznego Nginx.
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

