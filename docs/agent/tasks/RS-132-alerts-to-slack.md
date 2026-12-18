# RS-132 — All server alerts to Slack, no Telegram

- **Phase:** R (side task)
- **Status:** done
- **Tier:** medium (D-542): changes the Netdata notify config, the ops compose env and the rehearsal check within D-426; no app code, no production change by agents (the owner applies it on `sigrak-1`)
- **Owner:** igi/festive-cerf-lyr5wy
- **Agents and skills:** `devops` (ops config, rehearsal, server guides), `technical-writer` (developer handbook and its Indonesian PDF), `qa` (review), `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** developer (DevOps; D-541); the owner merges
- **Approving PR:** #220 (the owner's merge approves it)
- **Depends on:** —
- **Can run in parallel with:** any task outside the files under *Output*
- **Context budget:** small (under 100K)

## Goal

The owner moved Uptime Kuma's notifications from Telegram to Slack on `sigrak-1` (2026-12-18) and chose (interview below) to send every server alert to Slack: each service posts to its own Slack channel through its own webhook (Netdata reads `NETDATA_SLACK_WEBHOOK_URL`), and Telegram is removed from D-426, the ops config and every guide.

## Interview

| Question | Answer |
|---|---|
| Netdata alerts: keep Telegram or move to Slack? | Slack (owner, in the conversation, 2026-12-18) |
| Remove Telegram everywhere, Uptime Kuma included, or only for Netdata? | Everywhere: Uptime Kuma and Netdata both alert to Slack (owner, 2026-12-18) |
| One Slack webhook for all, or one per service? | One per service, so each has its own channel (owner, 2026-12-18) |

## Plan

1. **devops** — `deploy/ops/netdata/health_alarm_notify.conf`: Slack instead of Telegram (`SEND_SLACK`, `SLACK_WEBHOOK_URL`, a non-empty default recipient, role recipients `sysadmin`, `dba`, `webmaster`), per Netdata's stock `health_alarm_notify.conf`; `deploy/ops/netdata/health.d/sigrak-host.conf` comment; `deploy/ops/compose.yaml` passes `NETDATA_SLACK_WEBHOOK_URL` to `netdata` instead of the two Telegram variables; `deploy/ops/stack.env.example`: drop the Telegram block, one webhook variable per service (`NETDATA_…` read by Netdata, `UPTIME_KUMA_…` and `GLITCHTIP_…` pasted once into those tools); `deploy/test/rehearsal.sh`: the reachability check goes to `hooks.slack.com` instead of `api.telegram.org`. Guides in `docs/server/`: `pemantauan.md` (table, section 3 becomes Slack only, Uptime Kuma notification type **Slack** with the webhook, Netdata test lands in Slack, troubleshooting row), `runbook-insiden.md`, `jadwal-perawatan.md`, `uji-kekuatan-server.md`, `rekomendasi-tambahan.md`. Owner steps after the merge: fill the webhook variables in the ops `stack.env`, recreate `netdata`, run the test, delete the Telegram values and the bot if no longer used.
2. **technical-writer** — `docs/final/developer-handbook.md` and `docs/pdf/src/developer-handbook.md` (D-426 line), rebuilt `docs/pdf/developer-handbook.pdf` if the pipeline runs.
3. **orchestrator** — D-426 in `docs/agent/decisions/operations.md`, `docs/agent/context-details.md`, `docs/handbook/index.html`.

Done task files (P2-08, RS-29, R3-07) and the research archive keep their wording.

## Read first

- `docs/agent/decisions/operations.md`: D-426
- `docs/server/pemantauan.md` sections 1, 3, 4, 5, 8
- `deploy/ops/netdata/health_alarm_notify.conf`, `deploy/ops/compose.yaml` (`netdata`)

## Output

- `deploy/ops/netdata/health_alarm_notify.conf`, `deploy/ops/netdata/health.d/sigrak-host.conf`, `deploy/ops/compose.yaml`, `deploy/ops/stack.env.example`, `deploy/test/rehearsal.sh`
- `docs/server/pemantauan.md`, `runbook-insiden.md`, `jadwal-perawatan.md`, `uji-kekuatan-server.md`, `rekomendasi-tambahan.md`
- `docs/final/developer-handbook.md`, `docs/pdf/src/developer-handbook.md`, `docs/pdf/developer-handbook.pdf`
- `docs/agent/decisions/operations.md`, `docs/agent/context-details.md`, `docs/handbook/index.html`
- `app/services/queue/wait_metrics.ts`, `config/queue.ts` (comments only, found by `qa`)

## Done when

- [x] No Telegram left in the ops config, the rehearsal and the guides (done task files, the research archive and the `pemantauan.md` migration steps for servers set up before RS-132 excepted)
- [x] Netdata's config sends to Slack with `NETDATA_SLACK_WEBHOOK_URL`; the compose file passes it; Uptime Kuma and GlitchTip have their own webhook variables
- [x] D-426 says all server alerts go to Slack
- [x] `qa` report in the PR; CI green

## Result

- **Netdata to Slack:** `health_alarm_notify.conf` sends to Slack with recipient `#`, which posts to the webhook's own channel. Compose passes `NETDATA_SLACK_WEBHOOK_URL` from the ops `stack.env` into the container as `SIGRAK_SLACK_WEBHOOK_URL`, because `alarm-notify.sh` (Netdata v2.13.0) empties `SLACK_WEBHOOK_URL` before it reads the override.
  - Found while testing: the old Telegram config never sent anything, for the same reason.
  - Tested in the pinned image by `devops` and again by `qa`: alerts went to a fake webhook through the new name.
- **One channel per service:** `stack.env.example` has `NETDATA_SLACK_WEBHOOK_URL`, `UPTIME_KUMA_SLACK_WEBHOOK_URL` and `GLITCHTIP_SLACK_WEBHOOK_URL`, and no Telegram block; `pemantauan.md` section 3 makes one channel and webhook per service.
- **Other config:** `rehearsal.sh` checks the way out to `hooks.slack.com`.
- **Guides:**
  - All guides say Slack for Uptime Kuma (notification type **Slack**) and Netdata.
  - `pemantauan.md` has "Server yang sudah berjalan: pindah ke Slack", with the owner steps for `sigrak-1`.
- **Decisions and docs:**
  - D-426: every server alert goes to Slack, one channel and webhook per service.
  - `context-details.md`, the owner's handbook and the developer handbook with its PDF are updated to match.
- **Owner on `sigrak-1`:** follow "Server yang sudah berjalan: pindah ke Slack" in `pemantauan.md`:
  1. pull the repo;
  2. make the three channels and webhooks and fill the three variables;
  3. move Uptime Kuma's Slack notification and GlitchTip's alert rules to their own webhooks;
  4. `ops up -d --wait netdata` and run the test;
  5. delete the `TELEGRAM_*` and old `SLACK_WEBHOOK_URL` lines.
