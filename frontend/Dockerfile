# Build the React console, then serve it as a static Docker image.
# Usage:
#   docker build -t integra-frontend .
#   docker run --rm -p 8081:80 --add-host=host.docker.internal:host-gateway integra-frontend
#
# /web requests are proxied to apiBaseUrl from src/apiBaseUrl.ts.

FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build
RUN node read-backend-url.mjs > /backend-url

FROM nginx:1.29-alpine
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker-entrypoint.sh /usr/local/bin/integra-entrypoint.sh
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /backend-url /etc/integra/backend-url
RUN chmod +x /usr/local/bin/integra-entrypoint.sh
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/integra-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
