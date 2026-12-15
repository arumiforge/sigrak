# RS-106 — Mail settings from the console

- **Phase:** R (configuration system, D-566)
- **Status:** done
- **Tier:** medium (D-542; mail secret handling unchanged, so no raise to high)
- **Owner:** rs/rs-106-mail-settings
- **Agents and skills:** orchestrator; `backend` (code, Japa tests), `devops` (`deploy/` examples and compose, `docs/server/` guides); `qa` review; skills `sigrak-session`, `sigrak-server`, `sigrak-web`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** #191
- **Depends on:** RS-73 (D-572, D-575)
- **Can run in parallel with:** RS-77, RS-104, RS-46 part b, RS-81, RS-110, RS-66, RS-69, RS-103 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Every mail value is a console setting (D-431, D-572) read by the mailer, with `MAIL_*` empty on the servers; find the gaps in what RS-73 built and close only those.

## Read first

- `docs/agent/decisions/operations.md`: D-431, D-575, D-668 (search by ID)
- `docs/agent/decisions/product.md`: D-572
- `app/integrations/mail.ts`, `app/integrations/store.ts`, `app/configuration/registry/integrations.ts`, `app/jobs/send_mail.ts`, `config/mail.ts`, `start/env.ts`

## Gap check (orchestrator, 2026-12-15)

Already in place: seven registry entries `mail.smtp.host|port|security|username|password`, `mail.from_address|from_name` (password a `secret`, stored encrypted); the worker sends with them through `mailerFor` while `MAIL_MAILER` is empty; env wins when set; test mail, change flow, legacy copy and tests exist.

Gaps:
1. **Packages (D-575):** mail entries are server-specific but carry no `env` name, so `travels()` lets the non-secret mail values (host, port, sender, user) travel in a settings package. The public storage entries have the same gap (D-575 names both).
2. **Examples:** `deploy/stack.env.example` sets `MAIL_MAILER=smtp` and fills `SMTP_HOST`/`SMTP_PORT`; `deploy/compose.yaml` defaults `MAIL_MAILER` to `smtp`, so a server never runs from the console. They must be empty, with `json` kept only for restore drills and rehearsals.
3. **Guides:** `docs/server/panduan-sigrak-1.md` (stage 8 and the `stack.env` table) and `server-setup-flow.md` tell the owner to put SMTP in `stack.env`; `pemulihan-darurat.md` says to restore `MAIL_MAILER=smtp` after a drill.

## Output

- `app/configuration/registry/integrations.ts` (+ `types.ts`/`packages.ts` only if a flag is needed), tests in `tests/functional/`
- `deploy/stack.env.example`, `deploy/compose.yaml`, `.env.example` comment if needed
- `docs/server/panduan-sigrak-1.md`, `server-setup-flow.md`, `pemulihan-darurat.md` (Indonesian, D-419)
- `deploy/server/sigrak-setup.sh`: its closing hint no longer asks for SMTP in `stack.env`
- `start/env.ts`: the mail vars as an exported `mailEnvSchema` for the test

## Done when

- [x] Mail (and public storage) settings never travel in a package; a test proves it
- [x] An empty `MAIL_MAILER` from compose is accepted by the env schema and the worker sends with console values; a test proves it
- [x] `stack.env` examples and compose leave every `MAIL_*`/`SMTP_*` empty; drills still require `MAIL_MAILER=json`
- [x] Guides describe mail from the console (Integrasi → Email, test mail) and how to move `sigrak-1` from `stack.env` to the console; production is not touched (D-485)
- [x] Tests, lint and typecheck pass; `qa` review in the PR body

## Result

Done in #191 (approving PR; the owner's merge approves it).

- **Packages (D-575):** new `serverSpecific` flag on `SettingEntry`; `travels()` refuses it, so the seven mail and seven public-bucket entries are never offered, exported or imported (skipped as `not_portable`). Test in `tests/functional/configuration/packages.spec.ts`.
- **Empty env:** the mail vars sit in an exported `mailEnvSchema` (`start/env.ts`); empty values already validate as unset, so `config/mail.ts` falls back to `json` and the worker sends with the console values, the password read from the encrypted secret; `MAIL_MAILER=json` sends nothing (drills). Test in `tests/functional/integrations/integrations.spec.ts`. No other code reads `MAIL_*`/`SMTP_*`.
- **Deploy:** `deploy/stack.env.example` and `deploy/compose.yaml` leave all seven `MAIL_*`/`SMTP_*` empty; drills keep `MAIL_MAILER=json`; `sigrak-setup.sh` no longer asks for SMTP.
- **Guides:** `panduan-sigrak-1.md` stage 8 "Email lewat konsol" and the new "Memindahkan email ke konsol" (checks that the tag to deploy carries the new compose first, since `deploy.sh` takes `compose.yaml` from the tag); `server-setup-flow.md`; `pemulihan-darurat.md` (before and after the move).
- **Review:** qa round 1 at `8286316a` changes needed (old tag would stop mail on `sigrak-1`; restore note; test env restore; EYD), fixed in `f7d779ef` and `fd0686ee`; round 2 at `fd0686ee` pass with notes (info only); round 3 at `93ead223` (D-668) pass with notes (docs follow-ups below).
- **Interview (D-668):** the Turnstile site key is marked `serverSpecific` and stays per server; the chatbot base URL and model keep travelling.

**Owner action (production, D-485):** move `sigrak-1` to console mail with "Memindahkan email ke konsol" once a release with this PR is tagged, then update the password-manager copy of `stack.env`.

**Follow-ups:**
- Next docs sync (RS-81 owns `docs/drafts/`, `docs/final/`, `docs/pdf/`): `docs/drafts/staging-data.md:41` still says staging takes mail from env (`MAIL_MAILER`); `docs/drafts/settings-inventory.md` (`turnstile.site_key` row) should say it stays per server; `docs/final/developer-handbook.md` (and its `docs/pdf/src/` copy) and `docs/final/data-model.md` (`setting_packages`) should name server-specific entries (mail, public bucket, Turnstile site key; D-668) among what never travels.
- Console Integrasi page: no UI change needed.

## Interview answers

| Round | Question | Answer | Decision |
|---|---|---|---|
| 1 | Does the Turnstile site key travel in setting packages? | No, per server (recommended) | D-668 |
| 1 | Do the chatbot base URL and model travel in setting packages? | Yes (recommended) | D-668 |
