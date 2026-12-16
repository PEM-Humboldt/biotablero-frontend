ARG NODE_IMG_TAG=22-alpine3.24
ARG BUILD_CMD=build

# Build stage
FROM public.ecr.aws/docker/library/node:$NODE_IMG_TAG AS build

RUN corepack enable && corepack prepare pnpm@latest --activate

ENV NPM_CONFIG_LOGLEVEL=warn
WORKDIR /app

ENV NODE_OPTIONS="--max-old-space-size=4096"

COPY package.json .
COPY pnpm-lock.yaml .

RUN pnpm install --frozen-lockfile

COPY . .

ARG BUILD_CMD
RUN pnpm $BUILD_CMD

# Release stage
FROM public.ecr.aws/docker/library/node:$NODE_IMG_TAG AS release

WORKDIR /app

COPY --from=build /app/dist ./dist
COPY serve.json .

RUN npm install -g serve@~13.0.0

COPY generate-env.sh /generate-env.sh
RUN chmod +x /generate-env.sh

EXPOSE 5000
ENTRYPOINT ["/generate-env.sh"]
CMD ["serve", "-p", "5000", "-s", "dist", "--config", "/app/serve.json"]
