# ---- build: Next.js static export -> /app/out
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Leave empty for the public image (hosted tier not launched), or pass your gateway:
#   docker build --build-arg NEXT_PUBLIC_GATEWAY_URL=https://api.example.com .
ARG NEXT_PUBLIC_GATEWAY_URL=""
ENV NEXT_PUBLIC_GATEWAY_URL=$NEXT_PUBLIC_GATEWAY_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---- serve: static files only, no Node at runtime
FROM nginx:alpine
COPY --from=build /app/out /usr/share/nginx/html

# No external requests, no tracking, no server-side logic.
RUN printf '%s\n' \
  'server {' \
  '  listen 80;' \
  '  root /usr/share/nginx/html;' \
  '  index index.html;' \
  '  add_header X-Content-Type-Options nosniff always;' \
  '  add_header Referrer-Policy no-referrer always;' \
  '  location /_next/static/ { add_header Cache-Control "public, max-age=31536000, immutable"; }' \
  '  location / { try_files $uri $uri.html $uri/ /index.html; }' \
  '}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
