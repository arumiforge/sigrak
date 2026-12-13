<!--
Fill every section; write "—" where nothing applies. Rules: D-541 (approval), D-542 (tiers), D-543 (controls).
No AI attribution anywhere in the title or body (CLAUDE.md); commit-policy fails the PR otherwise.
-->

## Summary

What changes and why, in one to three sentences.

## Task and tier

- **Task:** `docs/agent/tasks/<ID>-<slug>.md`
- **Tier:** low / medium / high / production <!-- D-542; when in doubt, the higher one -->
- **Approver:** owner / developer / Tim Validasi SIGRAK <!-- by area, D-541 -->

## Decisions

- D-… <!-- decisions this PR follows or records; new entries are in docs/agent/decisions/ -->

## Checks run

- [ ] `pnpm lint`, `pnpm typecheck`
- [ ] Tests: <!-- which suites, result -->
- [ ] `pnpm build`
- [ ] Other: <!-- e.g. scripts, docs PDF, manual check; "—" for docs-only -->

## Screenshots

<!-- UI changes: 360 px and 1280 px, light and dark where it matters. Otherwise "—". -->

## Review

<!--
Low: CI only, write "—".
Medium: the qa report (a separate agent given only the diff, the task file and the cited decisions).
High: the qa and security reports, then the human of the area confirms below.
-->

- **Reviewed commit:** <!-- sha -->
- **qa:** <!-- verdict and findings -->
- **security:** <!-- high tier only -->
- **Data pre-check:** <!-- business-analyst, data sets only (D-447); otherwise "—" -->
- **Approval:** <!-- high tier, e.g. "Developer: approved at <sha>" -->
