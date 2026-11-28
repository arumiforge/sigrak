# Cloudflare settings for sigrak.com

What the owner sets in the Cloudflare dashboard, as values to click through. Nothing here is applied by a script and no API token is kept in the repository. Step-by-step guide (Indonesian): [`docs/server/cloudflare-access.md`](../../docs/server/cloudflare-access.md).

| File | What | Decisions |
|---|---|---|
| `tunnel-ingress.yaml` | Public hostnames of each VPS's tunnel → `127.0.0.1` ports | F-004, D-417, D-425 |
| `access-applications.yaml` | Access groups and the four applications (`Server sigrak`, `SIGRAK admin`, `SIGRAK staging`, `SIGRAK ops`) | D-417, D-425 |
| `security-rules.yaml` | WAF custom rules, the `POST /masuk` rate limit with Managed Challenge, bot settings | D-427, D-479, D-482 |
| `cache-rules.yaml` | Cache Rules for hashed assets, Smart Tiered Cache, speed settings | D-429, D-414 |
| `dns-mail.yaml` | SPF, DMARC, null MX and empty DKIM while the domain sends no mail | D-431 |

Change a file here first (PR), then the dashboard, so the repository stays the record of what is set.
