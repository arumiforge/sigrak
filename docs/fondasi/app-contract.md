# App contract

> Copied from Fondasi `docs/app-contract.md`@`b68fd7f` (D-490, D-549). SIGRAK's own copy and a reference (D-548): SIGRAK may adapt it, and SIGRAK's `D-…` decisions win where they differ. SIGRAK changes: marked **SIGRAK:** in the text and listed in [README.md](README.md).

The recommended rules for every app on an Arumi Studios VPS, whatever its stack (PHP, Node, Python, Go…); a
reference, not binding (F-052): each app adopts and adapts them after an interview with the user.
With them, a new app never re-decides the server, and `check.sh` can watch every app the same way.

## Layout and ports

| Rule | Why |
| --- | --- |
| Everything of an app under `/opt/apps/<app>/` (checkout in `src/`, one folder per environment: `staging/`, `production/`) | One place per app; backups and checks know where to look |
| One line per environment in `/opt/apps/PORTS`: `<port> <app>-<env> <public hostname>` | No two stacks share a port; `check.sh` tests the hostname through the tunnel |
| Ports 8100–8199. SPMB takes them from the bottom; other apps from the top (8199, 8198…), skipping any port already listed or used by a container | No collision with SPMB's automatic picking |
| Publish **only** `127.0.0.1:<port>:<container port>` | Docker bypasses ufw; loopback keeps the app private until the tunnel exposes it |
| Compose project `<app>-<env>`, own network and named volumes, its own database container | Stacks never share data by accident; one app's restore never touches another |
| `restart: unless-stopped`, a `healthcheck` on every service, json-file logs with `max-size: 10m`, `max-file: 5` | Survives reboots; `up --wait` knows when it is ready; logs cannot fill the disk |
| Starting point: [`deploy/server/base/templates/app.compose.yaml`](../../deploy/server/base/templates/app.compose.yaml) | Already follows every rule above |

## Secrets and settings

- Settings and secrets in a `stack.env` / `.env` next to the compose file, mode `600`, made **on the server**
  (`openssl rand -hex 24`), never in git, never in a chat. Keep a copy of encryption keys in the password manager.
- Integrations use the standard variable names and "environment wins over the panel" ([settings.md](settings.md)).
- Files: VPS disk by default, S3-compatible optional ([storage.md](storage.md)).

## Access from outside

- One tunnel per VPS (F-004): add a *Public Hostname* in the Cloudflare dashboard → `http://127.0.0.1:<port>`
  (always `127.0.0.1`, not `localhost`). Staging and admin-only apps go behind the Access application.
- A separate tunnel only for another client or Cloudflare account: `cloudflared` runs as its own systemd
  unit with its own token, kept on the server.
- Repository access: a read-only deploy key per repository with an SSH alias `github-<app>`; scripts never
  create or read keys.

## Data and backups

- A daily backup per environment (database dump + uploaded files + the env file) into
  `/opt/apps/<app>/<env>/backups/`, kept 14 days, `0600` files in a `0700` folder; one before every deploy.
  **SIGRAK:** 7 days locally (D-404); PostgreSQL through pgBackRest with WAL archiving (D-398, D-430); guide
  [`docs/server/backup-dan-pemulihan.md`](../server/backup-dan-pemulihan.md).
- Off-site copies: restic to a bucket of its own per app (not the app's file bucket), password in the
  password manager. **SIGRAK:** production backups go to IDCloudHost, a monthly second copy to R2, staging to
  Backblaze B2 (D-484).
- Production personal data never goes to staging.

## Deploys

- Build images from an exact commit (label `org.opencontainers.image.revision`), tag = first 12 characters.
- Staging first; production runs the image that ran on staging.
- Keep the previous image for a one-command rollback; migrations are not rolled back — restore the backup.

## App check adapter (optional, recommended)

`deploy/server/base/check.sh` checks every app the same way (local port, public hostname). An app adds its own read-only checks
— containers per environment, recent backups, migrations pending, first admin created — as
`/opt/apps/<app>/check-app`, a copy of or link to a script in the app's repository, starting from
[`deploy/server/base/templates/check-app`](../../deploy/server/base/templates/check-app) (SIGRAK's own
adapter: [`deploy/server/check-app`](../../deploy/server/check-app)). Contract: read-only, prints `[ok]`/`[--]`/`[!!]`
lines and `NEXT: …` steps, exits 0 when fine, finishes within 120 s. `check.sh` shows it under "App: <app>",
collects its next steps and reports state S3 while any adapter exits non-zero.

## Adding an app, step by step

```bash
sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh   # free RAM/disk, taken ports, state
mkdir -p /opt/apps/<app>/production && cd /opt/apps/<app>/production
cp /opt/apps/sigrak/src/deploy/server/base/templates/app.compose.yaml compose.yaml   # edit image, port, healthcheck
echo "8199 <app>-production <hostname>" >> /opt/apps/PORTS             # a port nothing else uses
docker compose -p <app>-production --env-file stack.env up -d --wait
curl -sI http://127.0.0.1:8199/                                         # then the tunnel route in the dashboard
sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh              # the app now shows "answers"
```

Memory: each MySQL/PostgreSQL takes about 300–400 MB; check free RAM before adding a stack.
