# RS-143 — CrowdSec bans refused by Cloudflare

- **Phase:** R3 (operations)
- **Status:** done
- **Tier:** medium (D-542: a server script and its guide; the owner makes the Cloudflare and server steps himself)
- **Owner:** pw/gifted-turing-8j38ul
- **Agents and skills:** `devops` (script, tests, `check-app`, guides), `qa` (review); `sigrak-server`, `bahasa-indonesia-plain`
- **Approver:** owner
- **Approving PR:** #238
- **Depends on:** —
- **Can run in parallel with:** RS-91, RS-92
- **Context budget:** small (under 100K)

## Goal

CrowdSec's bans reach Cloudflare again within a minute or two, and a refusal by Cloudflare's rate limit no longer makes the sync knock every minute or hide behind a generic error.

## Facts

- Production, 2026-12-24: every run of `sigrak-crowdsec-cloudflare-sync` gets HTTP 429, code 10040 "you have been ratelimited". When it began is not known. No active bans at that moment.
- Cloudflare ([Lists API](https://developers.cloudflare.com/waf/tools/lists/lists-api/)): lists kept up to date by a CrowdSec integration get one bulk operation every 24 hours per account; beyond that 429 with code 10040. It advises a separate list that is not managed by CrowdSec for more frequent updates.
- Not stated there: how Cloudflare recognises such a list, which calls count as bulk, whether a refused call extends the wait. The name `sigrak_crowdsec` and the item comment `crowdsec` are the likely cause, not a proven one.
- The Free plan has one list, so the old one goes before the new one is made.

## Read first

- `docs/agent/decisions/operations.md`: D-427, D-487
- `deploy/crowdsec/sigrak-crowdsec-cloudflare-sync.sh`, `deploy/crowdsec/test/run.sh` (section 7)
- `deploy/server/check-app` (CrowdSec part), `deploy/server/test/check-app.test.sh`
- `docs/server/server-setup-flow.md`, section CrowdSec

## Output

1. **Neutral names.** The list is `sigrak_blokir`; no item comment, list name or description sent to Cloudflare holds the word "crowdsec". The same name in `deploy/cloudflare/`, `stack.env.example`, `sigrak-setup.sh` and every guide in `docs/server/`.
2. **State per list.** The saved state belongs to one list ID: a new `CF_LIST_ID` always gets a full push, also when the bans did not change, and is never held back by the old list's wait.
3. **Wait after a 429.** Code 10040: the longer of `Retry-After` and 15 minutes, doubling at each refusal in a row, up to 25 hours (past the 24-hour rule, in case refused calls count). Any other 429 (an earlier write still being processed, the general API limit): `Retry-After` when Cloudflare sends it, up to 25 hours, else 1 minute, never doubling. The wait is kept in the state folder; runs inside it send nothing and stay quiet; a success, or a finished wait with nothing left to send, clears it. A damaged wait file never blocks the sync. Other errors keep the retry of every minute.
4. **`check-app`** says that Cloudflare is refusing the updates and until when the sync waits, instead of "bans reach Cloudflare".
5. **Guide** (`server-setup-flow.md`): moving from the old list to the new one, in an order that works with one list on the Free plan and a rule that uses it, new script installed first; then a check with a documentation address (add a ban, sync, remove it, sync) that shows two updates within minutes are accepted; what to do when 10040 comes back.
6. Tests for 1–4 in the two existing test scripts.

## Done when

- [x] `deploy/crowdsec/test/run.sh` section 7 and `deploy/server/test/check-app.test.sh` cover the new behaviour and pass
- [x] No `sigrak_crowdsec` left outside old task files
- [x] D-487 names the new list and the reason
- [x] qa report in the PR
- [x] Owner, after the merge: switch on `sigrak-1` and the two-update check

## If the new list is refused too

The name was not the cause. Next option to put to the owner: write the bans into the expression of the WAF rule itself (Rulesets API, limited expression length) instead of a list.

## Result

Approved by the merge of #238. Everything under *Output* is in place; the tests ran against a real CrowdSec container and a fake Cloudflare API, and the owner's two-update check on `sigrak-1` passed on 2026-12-25: Cloudflare accepted three updates of the new list within eight minutes, an added and a removed ban among them.

- **Another possible cause:** Cloudflare's endpoints page answers a successful write with HTTP 201, and the old script accepted only 200, so it may have sent the same list again every minute. The script now accepts both. The check does not tell this cause from the list name, since both changed at once.
- **`check-app`:** `[!!]` with the end time for code 10040, `[--]` for a short wait, `[!!]` when other 429s last 15 minutes or more.
- **WAF rule:** it keeps the name `CrowdSec`; the guide renames it only if 10040 returns.
- **qa:** the first review asked for changes (a short 429 got the long wait; the new list ID was missing from the password manager step), the second passed.
- Neither shell test runs in CI.
- **Follow-up PR:** the owner's account is in neither `adm` nor `systemd-journal`, so the guide's `journalctl` said "No entries". Commands in `docs/server/` and the hints of `check-app` now carry `sudo` where they need root, and the guides' `dc` helper works from that account.
