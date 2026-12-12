FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile || bun install
COPY . .
RUN bun run build

FROM oven/bun:1-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DATABASE_PATH=/data/app.db
# ffmpeg only needed for local whisper.cpp STT; harmless otherwise.
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./
COPY --from=build /app/client/dist ./client/dist
COPY server ./server
COPY drizzle ./drizzle
VOLUME ["/data"]
EXPOSE 3000
CMD ["bun", "server/src/index.ts"]
