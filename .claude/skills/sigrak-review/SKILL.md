---
name: sigrak-review
description: Review a SIGRAK change by its risk tier (D-542) — pick the tier, run the independent reviewers as separate agents (qa for medium and high, security for high, business-analyst for the data pre-check), use the checklist per tier, and write the review section of the PR body with verdict, reviewed commit and the approver line (D-541). Use before asking the owner to merge any PR, and inside the qa and security agents.
---

# Review by tier

Rules: D-541 (who approves, who merges), D-542 (tiers, no self-review), D-543 (the PR section is checked later by CI), D-447 (data pre-check). Search them in `docs/agent/decisions/process.md` and `domain.md`.

## 1. Pick the tier

| Tier | When | Needs before the owner merges |
|---|---|---|
| Low | wording, typos, docs, dependency bumps | CI green |
| Medium | a feature or fix inside existing decisions | task file, CI green, `qa` report |
| High | personal data, permissions and RLS, sign-in, migrations of existing data, curriculum data and academic rules, AI output shown to users, payments, deletion | a D-… entry before code, `qa` and `security` reports, the human of the area confirms in the PR |
| Production | live servers, secrets, DNS, backups | the owner runs it (D-485); agents only prepare scripts and guides |

In doubt, take the higher tier. The tier stands in the task file and in the PR body.

## 2. Run the reviewers (the writing session never reviews itself)

Start each reviewer as a **separate agent** with only:
- the diff: the PR number or `git diff origin/main...HEAD`, at a named head commit;
- the task file path;
- the decision IDs the task cites.

No summary of what the change "should" do and no conclusions of the writing session: the reviewer judges what is in the diff.

| Reviewer | Tier | Looks at |
|---|---|---|
| `qa` | medium, high | correctness and the checklist below |
| `security` | high | personal data, permissions, tenancy, secrets |
| `business-analyst` | data sets (curriculum, taxonomy, regulations, calendars) | every item against its official source; flags with reason and source location (D-447) |

Fix the findings in the same PR (by the role that owns the file) and run the reviewer again on the new head commit when a finding was `changes needed`.

## 3. Checklists

**Every tier**
- [ ] CI green; `commit-policy` passes (no AI attribution, owner as author, Conventional Commits).
- [ ] Only files in the task's *Output*; nothing under `docs/sources/` unless the owner asked.
- [ ] Language policy of `CLAUDE.md`: English repo text, Indonesian UI text through `resources/lang/id`, Indonesian server guides and PDFs, EYD V (D-471).
- [ ] No emails, names, IPs, tokens or other personal data in the repository.

**Medium adds**
- [ ] Every *Done when* item of the task file is met, or the gap is stated.
- [ ] The change follows the decisions it cites and contradicts no other decision in that area.
- [ ] Logic is right on the edge cases (empty, one, many; missing data; both school levels SD/MI and SMP/MTs where it applies).
- [ ] Tests cover the new behaviour and pass; `pnpm lint` and `pnpm typecheck` pass for code changes.
- [ ] UI: every state (loading, empty, error, success), screenshots at 360 and 1280 px, `sigrak-ui` and `sigrak-feedback` rules.
- [ ] Docs, the feature inventory (D-546) and the handbook are updated where the change affects them.

**High adds** (`security`)
- [ ] A D-… entry recorded before the code.
- [ ] Personal data: minimum fields, masking, retention, logs and exports per `sigrak-web` and UU PDP; no student personal data in AI prompts (D-347).
- [ ] Every route and job checks permission and ownership; tenant context set per transaction (D-429); RLS policies cover new tables (D-398).
- [ ] Migrations of existing data are forward-only (D-085) and safe on a populated database.
- [ ] Curriculum data and academic rules: the `business-analyst` pre-check is done and the flags are answered.
- [ ] Secrets only in env or the panel; `pnpm audit:prod` clean.

## 4. Review section of the PR body

Put this at the end of the PR body (the PR template from RS-59 carries the same headings). One block per reviewer that ran; `—` for one the tier does not need.

```markdown
## Review

- **Tier:** medium (D-542)
- **Task:** `docs/agent/tasks/<ID>-<slug>.md` · **Decisions:** D-…, D-…
- **qa** (separate agent, reviewed `<sha>`): pass / pass with notes / changes needed
  - Checks run: `pnpm lint` ✓, `pnpm typecheck` ✓, `pnpm test` ✓
  - Findings: 1. `<file>:<line>` — what is wrong — fix (severity) · or "none"
- **security** (reviewed `<sha>`): — / verdict and findings
- **Data pre-check** (business-analyst): — / report path and flag count
- **Approver:** Owner merges · Developer: approved at `<sha>` (D-541; architecture, frontend, backend, database, DevOps, security)
```

A finding fixed after the review is marked "fixed in `<sha>`". The owner's merge approves the exact head commit (D-541).
