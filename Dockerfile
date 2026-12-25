FROM oven/bun:1.5.0
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile

COPY assets ./assets
COPY scripts ./scripts

RUN bun run generate
COPY src ./src

USER bun
EXPOSE 8080

CMD ["bun", "src/server.ts"]
