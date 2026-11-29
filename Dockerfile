FROM node:20-alpine

RUN apk add --no-cache tzdata
ENV TZ=Asia/Jakarta

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY . .

ENV PORT=3000
ENV DATA_DIR=/app/data-store

EXPOSE 3000

CMD ["node", "server.js"]
