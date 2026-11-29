# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
# tippecanoe for the map tiles (RS-14, D-437). Built by scripts/data/boundaries/tiles.sh from a git checkout of
# felt/tippecanoe at the pinned tag and commit (the build context); nothing is fetched from GitHub here.
#
# Debian packages come over plain HTTP by default. Behind a TLS-intercepting proxy, tiles.sh passes the proxy's
# CA as the build secret `ca`: apt then switches to HTTPS and trusts that file for this build only. The CA is
# never copied into a layer.
ARG DEBIAN=debian:trixie-slim@sha256:8aa5a7bf5a1955bddbe7d74fcdd0b91ab30e74362a8b73af672b0481b35b44a0

FROM ${DEBIAN} AS apt-base
RUN --mount=type=secret,id=ca,required=false,mode=0444 <<'EOF'
set -eu
if [ -s /run/secrets/ca ]; then
  sed -i 's|http://deb.debian.org|https://deb.debian.org|g' /etc/apt/sources.list.d/debian.sources
  echo 'Acquire::https::CAInfo "/run/secrets/ca";' >/etc/apt/apt.conf.d/99build-ca
fi
EOF

FROM apt-base AS build
RUN --mount=type=secret,id=ca,required=false,mode=0444 \
  apt-get update \
  && apt-get install -y --no-install-recommends build-essential libsqlite3-dev zlib1g-dev \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY . .
RUN make -j"$(nproc)" tippecanoe tile-join tippecanoe-decode \
  && install -m 0755 tippecanoe tile-join tippecanoe-decode /usr/local/bin/

FROM apt-base
RUN --mount=type=secret,id=ca,required=false,mode=0444 \
  apt-get update \
  && apt-get install -y --no-install-recommends libsqlite3-0 zlib1g libstdc++6 \
  && rm -rf /var/lib/apt/lists/* /etc/apt/apt.conf.d/99build-ca
COPY --from=build /usr/local/bin/ /usr/local/bin/
WORKDIR /work
ENTRYPOINT ["tippecanoe"]
