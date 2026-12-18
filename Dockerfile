# Production image of SIGRAK: one image for every process role (D-388, D-415).
# The role is the command: web (default), exam, worker-ai, worker-exports,
# worker-default, scheduler, migrate, curriculum (see bin/role).
#
# Build (CI passes the release and the commit):
#   docker build \
#     --build-arg APP_VERSION=2027.1.0 \
#     --build-arg APP_REVISION="$(git rev-parse HEAD)" \
#     -t ghcr.io/arumiforge/sigrak:"$(git rev-parse --short=12 HEAD)" .
#
# Behind an intercepting proxy (cloud sessions), give its CA as a build
# secret; it is mounted only while a step downloads and never lands in a layer:
#   docker build --network host \
#     --build-arg HTTPS_PROXY --build-arg HTTP_PROXY --build-arg NO_PROXY \
#     --secret id=ca,src=/path/to/ca-bundle.crt ...
#
# Every base image and download is pinned (D-412); Renovate updates them.
# The base is Debian slim (D-412), named with its release (trixie) so a Node
# patch update never moves the image to another Debian release by itself.

ARG NODE_IMAGE=node:26.15.1-trixie-slim@sha256:733cc443cf6497f7bbaa3e522c0367f36a806b53713eae68cbc28bfbc5e8849b

# ---------------------------------------------------------------------------
# pnpm, at the version pinned in package.json (D-422)
FROM ${NODE_IMAGE} AS pnpm
WORKDIR /src
ENV PNPM_HOME=/pnpm \
    CI=true
COPY package.json ./
RUN --mount=type=secret,id=ca,required=false \
    if [ -s /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi \
    && version="$(node -p 'require("./package.json").packageManager.split("@")[1]')" \
    && npm install --global --no-fund --no-audit "pnpm@${version}" \
    && pnpm --version

# ---------------------------------------------------------------------------
# Every package from the lock file into pnpm's store. Changes only when the
# lock file or the pnpm settings change, so the layer stays cached otherwise.
FROM pnpm AS fetch
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=secret,id=ca,required=false \
    if [ -s /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi \
    && pnpm config set store-dir /pnpm/store \
    && pnpm fetch --frozen-lockfile

# ---------------------------------------------------------------------------
# node ace build, then production dependencies only (offline, from the store)
FROM fetch AS build
COPY . .
RUN pnpm install --offline --frozen-lockfile
RUN node ace build
WORKDIR /src/build
RUN cp ../pnpm-workspace.yaml . \
    && pnpm install --offline --frozen-lockfile --prod \
    && rm -rf tests spikes

# ---------------------------------------------------------------------------
# Typst CLI and the pinned fonts for PDFs on worker-exports (D-450): Liberation
# 2.1.5, Noto Naskh Arabic 2.021 (not the distribution's 2.004), New Computer
# Modern Math from typst-assets at the Typst version. The Typst binary is the
# static musl build: it needs no system library, so it runs on Debian as well.
FROM ${NODE_IMAGE} AS typst
ARG TARGETARCH
ARG TYPST_VERSION=0.15.1
ARG TYPST_SHA256_AMD64=a6d077d0a95eed5a2eba715b2dae06be954f624ccbf85758a03f389ded33118c
ARG TYPST_SHA256_ARM64=5aa8d74a3d906e60ea12a66ac2f37f8eef1b14cbad7182a745e393a10c23dcee
ARG NOTO_NASKH_VERSION=2.021
ARG NOTO_NASKH_SHA256=6c050ab9bd087d69b733c505a7576e60c528c2f33cd7b91005a5bd7da4514032
ARG NEWCM_MATH_SHA256=d66ac1cc91c55c24d3636ae2df1238076debdff51841f9893fc5419cc2df3df7
RUN --mount=type=secret,id=ca,required=false \
    set -eu \
    && if [ -s /run/secrets/ca ]; then export SSL_CERT_FILE=/run/secrets/ca CURL_CA_BUNDLE=/run/secrets/ca; fi \
    && export DEBIAN_FRONTEND=noninteractive \
    && apt-get update \
    && apt-get install -y --no-install-recommends \
         ca-certificates curl xz-utils unzip 'fonts-liberation=1:2.1.5-*' \
    && rm -rf /var/lib/apt/lists/* \
    && case "${TARGETARCH:-amd64}" in \
         amd64) arch=x86_64; sum="$TYPST_SHA256_AMD64" ;; \
         arm64) arch=aarch64; sum="$TYPST_SHA256_ARM64" ;; \
         *) echo "unsupported architecture ${TARGETARCH}" >&2; exit 1 ;; \
       esac \
    && mkdir -p /out/bin /out/fonts /tmp/dl && cd /tmp/dl \
    && curl -fsSL -o typst.tar.xz \
         "https://github.com/typst/typst/releases/download/v${TYPST_VERSION}/typst-${arch}-unknown-linux-musl.tar.xz" \
    && echo "${sum}  typst.tar.xz" | sha256sum -c - \
    && tar -xJf typst.tar.xz \
    && install -m 0755 "typst-${arch}-unknown-linux-musl/typst" /out/bin/typst \
    && curl -fsSL -o naskh.zip \
         "https://github.com/notofonts/arabic/releases/download/NotoNaskhArabic-v${NOTO_NASKH_VERSION}/NotoNaskhArabic-v${NOTO_NASKH_VERSION}.zip" \
    && echo "${NOTO_NASKH_SHA256}  naskh.zip" | sha256sum -c - \
    && unzip -q naskh.zip -d naskh \
    && cp naskh/NotoNaskhArabic/hinted/ttf/NotoNaskhArabic-Regular.ttf \
          naskh/NotoNaskhArabic/hinted/ttf/NotoNaskhArabic-Bold.ttf /out/fonts/ \
    && curl -fsSL -o /out/fonts/NewCMMath-Regular.otf \
         "https://raw.githubusercontent.com/typst/typst-assets/v${TYPST_VERSION}/files/fonts/NewCMMath-Regular.otf" \
    && echo "${NEWCM_MATH_SHA256}  /out/fonts/NewCMMath-Regular.otf" | sha256sum -c - \
    && for font in \
         LiberationSans-Regular LiberationSans-Bold LiberationSans-Italic LiberationSans-BoldItalic \
         LiberationSerif-Regular LiberationSerif-Bold LiberationSerif-Italic LiberationSerif-BoldItalic \
         LiberationMono-Regular; do \
         cp "/usr/share/fonts/truetype/liberation/${font}.ttf" /out/fonts/; \
       done \
    && chmod 0644 /out/fonts/* \
    && /out/bin/typst --version

# ---------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS runtime
ARG APP_VERSION=dev
ARG APP_REVISION=unknown

LABEL org.opencontainers.image.title="sigrak" \
      org.opencontainers.image.source="https://github.com/arumiforge/sigrak" \
      org.opencontainers.image.licenses="UNLICENSED" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${APP_REVISION}"

# tini as PID 1 forwards SIGTERM to the one Node process and reaps the Typst
# children; wget answers the web and exam healthcheck (bin/healthcheck). npm is
# not needed at run time and only adds findings to scans. Every Debian package
# is upgraded from Debian's repositories (trixie-security included) because a
# fix can land before the pinned Node image is rebuilt. apt fetches over HTTP
# and checks signatures, so this step needs no CA.
RUN set -eu \
    && export DEBIAN_FRONTEND=noninteractive \
    && apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && apt-get install -y --no-install-recommends 'tini=0.19.*' wget \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/* /var/cache/debconf/*-old /var/log/apt/* /var/log/dpkg.log \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
              /usr/local/bin/docker-entrypoint.sh \
    && mkdir -p /data \
    && chown node:node /data

COPY --from=typst /out/bin/typst /usr/local/bin/typst
COPY --from=typst /out/fonts /opt/typst/fonts
WORKDIR /app
COPY --from=build /src/build ./
COPY bin/role bin/healthcheck ./bin/

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3333 \
    LOG_LEVEL=info \
    APP_VERSION=${APP_VERSION} \
    APP_REVISION=${APP_REVISION} \
    SYSTEM_DATA_PATH=/data \
    TYPST_FONT_PATHS=/opt/typst/fonts \
    TYPST_IGNORE_SYSTEM_FONTS=true \
    TYPST_IGNORE_EMBEDDED_FONTS=true \
    TYPST_PACKAGE_PATH=/opt/typst/packages \
    TYPST_PACKAGE_CACHE_PATH=/tmp/typst-packages

# The app files belong to root and are read-only for the app user; it writes
# only to /tmp (a tmpfs with a read-only root file system) and /data (the
# named volume for personal-data files, D-400).
USER node
EXPOSE 3333
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 CMD ["/app/bin/healthcheck"]
ENTRYPOINT ["/usr/bin/tini", "-s", "--", "/app/bin/role"]
CMD ["web"]
