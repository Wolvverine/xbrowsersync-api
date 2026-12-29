# --------- Builder ---------
FROM node:24-trixie-slim AS builder

# API version (must match package.json / config.default). Rebuilds keep this
# pin and publish a dated tag so OS/Node patches land without a version bump.
ENV VERSION=1.3.1

WORKDIR /usr/src/app

COPY package*.json ./

RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install -y --no-install-recommends python3 python3-setuptools make g++ && \
    npm ci && \
    rm -rf /var/lib/apt/lists/*

COPY . .
RUN npm run build

# Production node_modules only (native addons compiled on this image). sqlite3
# lists its build tools (node-gyp, tar) as dependencies; its addon is in place
# by now and never loads them, so they stay out of the runtime image.
RUN npm prune --omit=dev && \
    rm -rf node_modules/node-gyp node_modules/tar node_modules/undici && \
    node -e "require('sqlite3')" && \
    npm cache clean --force

# --------- Production ---------
FROM node:24-trixie-slim AS production

ENV VERSION=1.3.1 \
    NODE_ENV=production

WORKDIR /usr/src/app

# Refresh Debian security updates on every rebuild, then drop npm/corepack/yarn.
# Their nested deps (tar, sigstore, glob, …) are unused at runtime and dominate
# image-scan CRITICAL/HIGH findings.
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get autoremove -y && \
    rm -rf /var/lib/apt/lists/* \
           /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn-* \
           /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg && \
    mkdir -p /usr/src/app/data

COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/info').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["node", "./api.js"]
