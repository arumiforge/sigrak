---
name: sigrak-server
description: Prepare, check and change SIGRAK's VPS (sigrak-1 main, sigrak-2 standby) and the Docker stacks on it — base/check.sh state, base/setup.sh on fresh or busy servers, sigrak-setup.sh, the app contract, ports, Cloudflare Tunnel routes, several servers, storage and settings rules. Use for any server, deploy, compose, tunnel, storage (S3) or env-vs-panel question in SIGRAK.
---

# Server work

> Copied from Fondasi `.claude/skills/fondasi-server`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths and decisions; no Fondasi checkout on the server; rules for changing Fondasi
> dropped. SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

1. **Ask for the state first.** Get the output of `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh`
   (alias `check`; on a new server the uploaded `check.sh`) and `sudo /opt/apps/sigrak/check-app`. Their
   State/Next/Needs attention block replaces re-explaining the server. Servers: `docs/fondasi/servers.md`
   (`sigrak-1` production, `sigrak-2` cold standby, `sigrak-staging` staging on its own VPS at `sigrak.web.id`;
   one environment per server, `SIGRAK_ENV` in `sigrak-setup.sh`, D-391, D-497). For a new or changed VPS ask for
   the REPORT block of `deploy/server/bench.sh` (`docs/server/uji-kekuatan-server.md`, D-496).
2. Keep the base scripts app-neutral (Fondasi F-015): SIGRAK-specific checks go into `deploy/server/check-app`,
   server setup into `deploy/server/sigrak-setup.sh`, never into `deploy/server/base/check.sh`.
3. Follow `docs/server/server-setup-flow.md` (SIGRAK's flow, Indonesian guides in `docs/server/`),
   `docs/fondasi/server-playbook.md` and `docs/fondasi/app-contract.md`. SIGRAK's stack is `deploy/compose.yaml`;
   other compose files start from `deploy/server/base/templates/app.compose.yaml`.
4. Settings: `docs/fondasi/settings.md` (environment wins over the panel, D-431). Files: `docs/fondasi/storage.md`
   with D-484 (IDCloudHost for personal data and backups, R2 for non-personal files, B2 for staging). Map files:
   R2 custom domain `peta.sigrak.com` limited to `maps/`, CORS for `app.`/`admin.`, uploaded with
   `node ace maps:publish` (D-493; `deploy/cloudflare/r2-maps.yaml`, `docs/server/cloudflare-access.md` §11).
5. Never break what runs: `check.sh` and `check-app` stay read-only; `setup.sh` keeps Docker packages, merges
   `daemon.json`, never restarts Docker while containers run, never switches ufw on over unlisted public services;
   SSH port open until the owner closes it with `CLOSE_SSH=1` from a tunnel SSH session (D-496; refused otherwise,
   15-minute reopen timer, VNC console as the emergency way in), password login off only after a proven key, sshd
   reloaded never restarted, no network config edits; `sigrak-setup.sh` stays idempotent (second run `changes: 0`);
   `bench.sh` purges only the packages it installed and writes only its test folder and the report.
6. No IPs, ports of real servers, secrets, tokens or emails in the repository; new rules go into SIGRAK's docs and a
   `D-…` decision. A change to a copied rule is marked **SIGRAK:** and listed in `docs/fondasi/README.md`.
7. After changing a script: `bash -n`, `shellcheck -x`; test `check.sh` against a fake layout with
   `APPS_ROOT=<dir> OFFLINE=1` (`deploy/server/test/check-app.test.sh` does this), and run the tests in
   `deploy/server/test/` (`setup-ssh-close.test.sh` covers the SSH lock-out guards).
