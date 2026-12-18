# RS-133 — Monitoring guide fixes from the `sigrak-1` setup

- **Phase:** R (side task)
- **Status:** done
- **Tier:** low (D-542): server guides only; no config, script or app change
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (server guides), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #221
- **Depends on:** RS-132 (merged)
- **Can run in parallel with:** any task outside `docs/server/pemantauan.md` and `docs/server/jadwal-perawatan.md`
- **Context budget:** small (under 60K)

## Goal

While setting up the ops panels on `sigrak-1` (2026-12-18), the owner hit five gaps in the guides. Fix them in `docs/server/pemantauan.md`, plus `jadwal-perawatan.md` where needed.

## Interview

| Question | Answer |
|---|---|
| Which fixes go in? | All five below (owner, 2026-12-18) |
| Alert test: monthly (`jadwal-perawatan.md`) or every three months (`pemantauan.md`)? | Monthly (owner, 2026-12-18) |

## Plan (devops)

1. **Webhook check without `ops exec`.** `ops exec netdata printenv SIGRAK_SLACK_WEBHOOK_URL | cut -c1-33` hung under sudo-rs. With `-T` it printed an empty line, even though the container had the value. Use `docker inspect` instead, in the RS-132 migration step and in the troubleshooting row:
   ```bash
   sudo docker inspect sigrak-ops-netdata-1 --format '{{range .Config.Env}}{{println .}}{{end}}' | grep SIGRAK_SLACK | cut -c1-58
   ```
   The expected answer is `SIGRAK_SLACK_WEBHOOK_URL=https://hooks.slack.com/services/`. Show only the prefix.
2. **`-T` on every non-interactive `ops exec` in `pemantauan.md`,** for example the Netdata `alarm-notify.sh test` command. This matches the sudo-rs hang already in the troubleshooting table of `panduan-sigrak-1.md` (PR #88). Interactive ones stay without `-T`, for example `./manage.py createsuperuser`.
3. **GlitchTip DSN scheme.** Section 1 (`SENTRY_DSN` / `SENTRY_BROWSER_DSN`, around line 96) must say both the `http` scheme and the `glitchtip:8000` host. With `https` the relay fails with `ERR_SSL_WRONG_VERSION_NUMBER`.
   - In the troubleshooting row "GlitchTip tidak menerima error baru", add: the app log `Browser error report could not be forwarded to GlitchTip` means checking the scheme.
   - Also add that a changed `stack.env` takes a redeploy with the same tag, not a restart.
4. **Portainer five-minute limit.** In section 6, step 1, say that the admin must be created within 5 minutes of the first start. If Portainer shows "Your Portainer instance timed out for security purposes", run `ops restart portainer`, take the new token with `ops logs --since 2m portainer | grep -i token`, and create the admin at once.
5. **Alert test schedule.**
   - `pemantauan.md` section 9 says the notification test runs every three months; make it monthly, as in `jadwal-perawatan.md`.
   - GlitchTip is tested with **⋮ → Send test** on the webhook recipient, not with a test rule.
   - Check that `jadwal-perawatan.md` line 136 and the monthly row agree.

## Read first

- `docs/server/pemantauan.md` sections 1, 2, 5, 6, 9 and 10
- `docs/server/jadwal-perawatan.md` (monthly row, "Pemantauan dan peringatan")

## Output

- `docs/server/pemantauan.md`, `docs/server/jadwal-perawatan.md`

## Done when

- [x] No `ops exec … | …` without `-T`, and no `printenv` check, in `pemantauan.md`
- [x] DSN scheme, Portainer limit and monthly alert test written as above
- [ ] CI green

## Result

Done in PR #221 (devops; tier low, CI only).

- `pemantauan.md`:
  - §1: both DSNs use `http` and `glitchtip:8000`; `https` fails with `ERR_SSL_WRONG_VERSION_NUMBER`.
  - §2: after a DSN change, redeploy with the running tag (`restart` does not re-read `stack.env`).
  - §5: `ops exec -T` on the Netdata test; optional webhook check by `docker inspect` (prefix only). The RS-132 migration subsection is deleted: the owner finished it on `sigrak-1` (2026-12-19), and no other server ran the ops stack before RS-132.
  - §6: Portainer admin within 5 minutes; on a timeout, `ops restart portainer` and a fresh token from `ops logs --since 2m`.
  - §9: alert test monthly; GlitchTip with **⋮ → Send test**.
  - §10: GlitchTip row (app log line, DSN scheme, redeploy with the same tag) and Slack row (`docker inspect`).
- `jadwal-perawatan.md` "Pemantauan dan peringatan" names the test per tool; the monthly row already agreed.
- RS-132 task file and `PROGRESS.md` no longer point to the deleted subsection.
