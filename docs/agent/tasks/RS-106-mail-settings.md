# RS-106 — Mail settings from the console

- **Phase:** R (configuration system, D-566)
- **Status:** in-progress
- **Tier:** medium (D-542; mail secret handling unchanged, so no raise to high)
- **Owner:** rs/rs-106-mail-settings
- **Agents and skills:** orchestrator; `backend` (code, Japa tests), `devops` (`deploy/` examples and compose, `docs/server/` guides); `qa` review; skills `sigrak-session`, `sigrak-server`, `sigrak-web`, `sigrak-review`
- **Approver:** owner (D-541)
- **Approving PR:** this task's PR
- **Depends on:** RS-73 (D-572, D-575)
- **Can run in parallel with:** RS-77, RS-104, RS-46 part b, RS-81, RS-110, RS-66, RS-69, RS-103 (no shared files)
- **Context budget:** small (under 100K)

## Goal

Every mail value is a console setting (D-431, D-572) read by the mailer, with `MAIL_*` empty on the servers; find the gaps in what RS-73 built and close only those.

## Read first

- `docs/agent/decisions/operations.md`: D-431, D-575 (search by ID)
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

- [ ] Mail (and public storage) settings never travel in a package; a test proves it
- [ ] An empty `MAIL_MAILER` from compose is accepted by the env schema and the worker sends with console values; a test proves it
- [ ] `stack.env` examples and compose leave every `MAIL_*`/`SMTP_*` empty; drills still require `MAIL_MAILER=json`
- [ ] Guides describe mail from the console (Integrasi → Email, test mail) and how to move `sigrak-1` from `stack.env` to the console; production is not touched (D-485)
- [ ] Tests, lint and typecheck pass; `qa` review in the PR body

## Result

Filled in on finish.
