# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
#
# PostgreSQL 18 + pgvector (the image deploy/compose.yaml pins) with pgBackRest added
# (D-398, D-404, R3-05). archive_command and the backup commands run inside this
# container, so WAL leaves the server without a sidecar.
#
# Build (on the server, or in CI later):
#   docker build -t sigrak-postgres:18-pgbackrest deploy/backup/postgres
#
# Build behind an HTTPS-only proxy (local tests): pass the proxy as a build argument and
# the proxy CA as a build secret. Neither ends up in the image.
#   docker build --network host --build-arg https_proxy="$HTTPS_PROXY" \
#     --secret id=ca,src=/path/to/ca-bundle.crt -t sigrak-postgres:18-pgbackrest deploy/backup/postgres
ARG BASE_IMAGE=pgvector/pgvector:0.8.7-pg18-bookworm@sha256:38681dc6eaf55308e2a4c6de392d131652dcfac70e1263e35cd9b5ea3fe39782
FROM ${BASE_IMAGE}

# Exact pgBackRest package from apt.postgresql.org (bump with the base image).
ARG PGBACKREST_VERSION=2.60.1-1.pgdg12+1

# The base image lists only its major's component ("18") of the PGDG repository;
# pgBackRest is in "main". The sed takes any major, so a major upgrade only changes BASE_IMAGE. ca-certificates is needed for TLS to the S3 endpoints. With a CA secret
# (build behind an HTTPS-only proxy) the sources switch to https and trust that CA.
RUN --mount=type=secret,id=ca,required=false,mode=0444 \
    set -eux; \
    sed -i 's#\(bookworm-pgdg main\) [0-9][0-9]*$#\1#' /etc/apt/sources.list.d/pgdg.list; \
    if [ -s /run/secrets/ca ]; then \
        sed -i 's#http://#https://#g' /etc/apt/sources.list.d/*; \
        echo 'Acquire::https::CAInfo "/run/secrets/ca";' >/etc/apt/apt.conf.d/99build-ca; \
    fi; \
    apt-get update; \
    apt-get install -y --no-install-recommends ca-certificates "pgbackrest=${PGBACKREST_VERSION}"; \
    rm -f /etc/apt/apt.conf.d/99build-ca; \
    rm -rf /var/lib/apt/lists/*; \
    install -d -o postgres -g postgres -m 0750 /var/lib/pgbackrest /var/spool/pgbackrest /var/log/pgbackrest; \
    rm -f /etc/pgbackrest.conf; \
    install -d -m 0755 /etc/pgbackrest; \
    pgbackrest version

LABEL org.opencontainers.image.title="sigrak-postgres" \
      org.opencontainers.image.description="PostgreSQL 18 + pgvector + pgBackRest for SIGRAK"
