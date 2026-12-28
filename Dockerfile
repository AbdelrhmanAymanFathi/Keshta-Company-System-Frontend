FROM node:22-alpine AS build 

WORKDIR /app 

COPY package*.json ./ 

RUN npm install 

COPY . . 

RUN npm run build 

FROM nginx:1.25-alpine 

ENV API_UPSTREAM=http://backend:3000

COPY --from=build /app/dist /usr/share/nginx/html 
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Render the nginx config template at startup, replacing only the
# ${API_UPSTREAM} placeholder with the runtime env value. sed is used
# (built into Alpine's busybox) instead of envsubst because envsubst would
# also clobber nginx's own variables ($host, $uri, $scheme, ...). This
# activates the SPA fallback (try_files ... /index.html) so direct URL
# access to client routes such as /login serves index.html instead of 404.
CMD /bin/sh -c "sed 's#\${API_UPSTREAM}#${API_UPSTREAM}#g' /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf && exec nginx -g 'daemon off;'"

EXPOSE 80
