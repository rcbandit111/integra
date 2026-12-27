# Build the React console, then serve it as a static Docker image.
# Usage:
#   docker build -t integra-frontend .
#   docker run --rm -p 8081:80 --add-host=host.docker.internal:host-gateway integra-frontend
#
# /web requests are proxied to API_UPSTREAM (default http://host.docker.internal:8080).

FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.29-alpine
ENV API_UPSTREAM=http://host.docker.internal:8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
