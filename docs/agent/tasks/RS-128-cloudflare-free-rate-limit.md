# RS-128 — No Cloudflare rate limit for `/masuk` on the Free plan

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): server guides, the Cloudflare checklist file and decisions only; no code, script or compose change
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (server guides, `deploy/cloudflare/`), `sigrak-server`, `sigrak-interview`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #217
- **Depends on:** —
- **Can run in parallel with:** RS-125, RS-127 and the rest of PR #216 (this task leaves `docs/server/aplikasi-lain.md` to the follow-up RS-129, since #216 edits it)
- **Context budget:** small (under 100K)

## Goal

While setting up the WAF on `sigrak-1` (conversation 2026-12-18), the owner found that a Cloudflare rate limiting rule on the Free plan offers only the Block action. The Cloudflare docs also limit its expression to the fields Path and Verified Bot, so the planned rule `Batas masuk per IP` (POST `/masuk` on `app.` and `admin.`, Managed Challenge, D-482) cannot be built: a path-only `/masuk` rule would also count page loads and the exam site `ujian.`, and would block a whole school lab. Record the owner's choice and bring the guides and the checklist file in line.

## Interview (2026-12-18)

| Question | Answer |
|---|---|
| Which sign-in limit on the Free plan? (no Cloudflare rule / Block with a very high limit / upgrade to Pro) | No Cloudflare rule (recommended): the app's own limits and the CrowdSec WAF rule with Managed Challenge do the work |
| Fix the guides in a PR now? | Yes |

Recorded as D-680; D-482's line on the Cloudflare rule now points to it.

## Read first

- `docs/agent/decisions/operations.md`: D-680; `docs/agent/decisions/product.md`: D-482 (*Schools behind one IP*), D-479
- `deploy/cloudflare/security-rules.yaml`, `deploy/cloudflare/README.md`
- `docs/server/cloudflare-access.md` section 5 and the checklist; `docs/server/sekolah-satu-ip.md` section 3 and the table at the top

## Output

- `deploy/cloudflare/security-rules.yaml`, `deploy/cloudflare/README.md`
- `docs/server/cloudflare-access.md`, `docs/server/sekolah-satu-ip.md`, `docs/server/README.md`, `docs/server/jadwal-perawatan.md`, `docs/server/rekomendasi-tambahan.md`
- `docs/handbook/index.html` (the "Keamanan server" card)
- `docs/agent/decisions/operations.md` (D-680), `docs/agent/decisions/product.md` (D-482 line)

## Done when

- [x] No guide or checklist file tells the owner to create a rate limiting rule for `/masuk`; each says why (Free plan: Block only, Path and Verified Bot only) and what protects sign-in instead
- [x] The free rate limiting slot is noted as kept for the GlitchTip ingest paths when a remote app needs them (D-671), path-only with Block
- [x] D-680 recorded; D-482 no longer says the Cloudflare rule uses a Managed Challenge

## Result

- D-680 recorded (operations); D-482's *Schools behind one IP* line points to it.
- `devops`: `security-rules.yaml` has `rate_limiting_rules: []` with the reason and the Pro rule as a comment; `cloudflare-access.md` section 5 item 2 and the checklist, `sekolah-satu-ip.md` (overview row, section 3, and the "Batas masuk di konsol" line that tied the app limit to a Cloudflare limit), `docs/server/README.md`, `jadwal-perawatan.md`, `rekomendasi-tambahan.md`, `deploy/cloudflare/README.md`. Handbook "Keamanan server" card updated.
- Checked live on 2026-12-18 with `curl` after the owner made the three Block rules: `peta.sigrak.com/lainnya.txt` 403, `/maps/index.json` 200, `.php`/`.env`/`/healthz/queues`/`PROPFIND` on `app.` 403, `/masuk` 200; map archives answer 206 with the right CORS origin for `app.` and `admin.`. The owner then made the Cache Rule `Peta`: archives go `MISS` then `HIT`, still 206, each origin keeps its own `Access-Control-Allow-Origin` from the cache.
- Low tier: no reviewer (D-542). Follow-up RS-129: `aplikasi-lain.md` step 6 after #216.
