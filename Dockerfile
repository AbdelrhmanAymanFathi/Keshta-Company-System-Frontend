FROM node:22-alpine AS build 

WORKDIR /app 

COPY package*.json ./ 

RUN npm install 

COPY . . 

RUN npm run build 

FROM nginx:1.25-alpine 

ENV API_UPSTREAM=http://host.docker.internal:3000

COPY --from=build /app/dist /usr/share/nginx/html 
COPY nginx.conf /etc/nginx/templates/default.conf.template

EXPOSE 80
