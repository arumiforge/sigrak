# Cloudflare settings for sigrak.com

What the owner sets in the Cloudflare dashboard, as values to click through. Nothing here is applied by a script and no API token is kept in the repository. Step-by-step guide (Indonesian): [`docs/server/cloudflare-access.md`](../../docs/server/cloudflare-access.md).

| File | What | Decisions |
|---|---|---|
| `tunnel-ingress.yaml` | Public hostnames of each VPS's tunnel → `127.0.0.1` ports | F-004, D-417, D-425 |
| `access-applications.yaml` | Access groups and the four applications (`Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, `SIGRAK ops`) | D-417, D-425 |
| `security-rules.yaml` | The `sigrak_crowdsec` IP list, its API token scope and WAF rule (Managed Challenge), the other WAF custom rules, no rate limiting rule on the Free plan (the slot kept for GlitchTip ingest of a remote app; the `POST /masuk` rule only on Pro), bot settings | D-427, D-479, D-482, D-487, D-680 |
| `cache-rules.yaml` | Cache Rules for hashed assets and map files, Smart Tiered Cache, speed settings | D-429, D-414, D-493 |
| `r2-maps.yaml` | `peta.sigrak.com` as the R2 custom domain for map files under `maps/`, the bucket's CORS policy for `app.` and `admin.` (GET/HEAD, Range), where the WAF and cache rules for it live | D-484, D-493 |
| `dns-mail.yaml` | SPF, DMARC, null MX and empty DKIM while the domain sends no mail | D-431 |

Staging runs on its own VPS (`sigrak-staging`, D-497) with its own domain `sigrak.web.id`: a second zone in the same account, the staging VPS's own tunnel (`staging_ingress` in `tunnel-ingress.yaml`), all behind Access `SIGRAK staging`.

Ports: every `127.0.0.1` port in `tunnel-ingress.yaml` has a line in `/opt/apps/PORTS` on its server ([app contract](../../docs/fondasi/app-contract.md)): `8199 sigrak-production app.sigrak.com` on `sigrak-1`, `8198 sigrak-staging app.sigrak.web.id` on the staging VPS (written by `sigrak-setup.sh`), and the ops lines from `deploy/ops/PORTS.example`, among them `8197 sigrak-ops-glitchtip glitchtip.sigrak.com`, which `check-app` reads to test GlitchTip.

Change a file here first (PR), then the dashboard, so the repository stays the record of what is set.
