FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN --mount=type=secret,id=npm_ca \
    if [ -f /run/secrets/npm_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca; fi \
    && npm ci --no-audit --no-fund \
    && test -x node_modules/.bin/nest

COPY . .

RUN npm run build

EXPOSE 3002

CMD ["npm", "run", "start:prod"]
