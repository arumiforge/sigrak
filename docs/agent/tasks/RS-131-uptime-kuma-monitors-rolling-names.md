# RS-131 — Uptime Kuma monitors that survive a rolling deploy

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): the monitoring guide only; no app code, no compose or script change
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (server guides), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #219 (the owner's merge approves it)
- **Depends on:** RS-129 (merged)
- **Can run in parallel with:** any task outside `docs/server/pemantauan.md` and `docs/server/aplikasi-lain.md`
- **Context budget:** small (under 60K)

## Goal

`docs/server/pemantauan.md` section 4 tells the owner to add one **Docker Container** monitor per app container by name (`web-1`, `web-2`, …, `exam-1`, workers, scheduler). On `sigrak-1` on 2026-12-18 the names were `web-33`…`web-36` and `exam-9`: `deploy.sh` rolls `web` and `exam` one replica at a time (`--scale` up, then the old one removed), so their numbers grow with every deploy and a monitor by name turns red after the next deploy while the app is healthy. Workers and the scheduler are recreated by `up -d` and keep their names (`worker-ai-1`, `worker-ai-2`, `worker-default-1`, `worker-exports-1`, `worker-exports-2`, `scheduler-1`).

Fix the table and its prose:

1. Docker Container monitors only for the services that keep their names: `worker-ai`, `worker-exports`, `worker-default` (one monitor per replica, count from `WORKER_*_REPLICAS`), `scheduler-1`; say how to list the real names (`docker ps --format '{{.Names}}' | grep '^sigrak-production-' | sort`) and that a changed replica count means adding or removing a monitor.
2. `web`: no per-container monitor. Say that the existing `Produksi: nginx` monitor (`/healthz` proxied to the `web` upstream) covers it, and why per-replica monitors are not used (rolling deploy numbers).
3. `exam`: a new HTTP(s) monitor `Produksi: ujian`, `https://ujian.sigrak.com/healthz`, 60 s (on the `ujian.` host nginx sends `/healthz` to the `exam` upstream, `deploy/nginx/templates/10-sites.conf.template`); it also covers the tunnel to the exam site.
4. `redis-cache`: a TCP Port monitor `sigrak-production-redis-cache-1`, port `6379`, 60 s (missing today).
5. `aplikasi-lain.md` around line 105 says the `worker-exports` number changes every deploy; check against `deploy.sh` and correct it if only `web` and `exam` change (the commands there may stay).

## Read first

- `docs/server/pemantauan.md` section 4
- `deploy/server/deploy.sh` (`roll`, step 7), `deploy/compose.yaml` (replicas), `deploy/nginx/templates/10-sites.conf.template`, `deploy/nginx/sigrak/site.conf`

## Output

- `docs/server/pemantauan.md`, `docs/server/aplikasi-lain.md` (one sentence, if wrong)

## Done when

- [x] No monitor in the guide names a `web` or `exam` container
- [x] The exam site and `redis-cache` have monitors; workers and the scheduler keep Docker Container monitors
- [x] CI green

## Result

- `pemantauan.md` section 4: `web` has no per-container monitor (`Produksi: nginx` covers it); new `Produksi: ujian` (HTTP(s) `https://ujian.sigrak.com/healthz`, 60 s, paused while `EXAM_REPLICAS=0` outside TKA, D-392) and `Produksi: Redis cache` (TCP `sigrak-production-redis-cache-1:6379`); Docker Container monitors only for worker and scheduler replicas, with the `docker ps` listing and the rule to add or remove a monitor when a replica count changes. Uptime Kuma field names are given as the UI shows them.
- `aplikasi-lain.md` line 105: the numbers that grow on deploy are `web` and `exam`, not `worker-exports` (`deploy.sh` rolls only those two; the rest get `up -d`, which keeps names).
- Not verified live: that Cloudflare's Browser Integrity Check lets Uptime Kuma's request to `ujian.` through; the first run of the monitor shows it.
- **Owner on `sigrak-1`:** add the monitors as in the table (no `web-…` or `exam-…` monitors).
