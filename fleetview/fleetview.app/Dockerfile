# 1) Angular bauen
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Mit nginx ausliefern; /api, /admin und /static gehen ans Backend (siehe nginx.conf)
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/fleetview/browser /usr/share/nginx/html
EXPOSE 80
