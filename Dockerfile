FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=optional --silent
COPY tsconfig.json ./
COPY src ./src
ENV TZ=America/Sao_Paulo
CMD ["npx", "tsx", "src/bot.ts"]
