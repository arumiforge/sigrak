# Decisions

Guide to the decision log (D-433, D-545). The entries live in five area files in [`decisions/`](decisions/); this file says which file holds what and keeps *Removed IDs*. IDs never change and each lives in exactly one file.

| File | Holds | Entries |
|---|---|---|
| [`decisions/product.md`](decisions/product.md) | What SIGRAK is and does for its users: scope, users and roles, features, plans and prices, positioning and brand, UI/UX, copy and spelling, public site, chatbot, maps | 279 |
| [`decisions/domain.md`](decisions/domain.md) | Education rules and data: curriculum, religious education, TKA and assessment, report cards, calendars, supervision instruments, regulations, taxonomy and layers, Profil Jenjang, reference data and its validation | 101 |
| [`decisions/stack.md`](decisions/stack.md) | How the software is built: frameworks, versions, architecture, database and tenancy, queues, AI engine, PDF and exports, formats, translations, tests and CI | 56 |
| [`decisions/operations.md`](decisions/operations.md) | How SIGRAK runs live: servers, Docker and nginx, Cloudflare, domains, deploys and releases, backups, monitoring, mail, storage, hardening and supply-chain checks, staging, ops guides | 51 |
| [`decisions/process.md`](decisions/process.md) | How people and agents work on the repository: language and attribution, branches and PRs, docs pipeline, decision log and tasks, agent roles, tiers, reviews and approvals, Codex, Fondasi | 41 |

## How to use it

- **Find an ID:** `grep -n '^### D-123 ' docs/agent/decisions/*.md`. Not there: look it up in *Removed IDs* below.
- **Find a topic:** `grep -il '<keyword>' docs/agent/decisions/*.md`, then open only the matching file and read the entry, not the whole file.
- **Add a decision:** put it at the bottom of the file of its area; when two areas fit, choose the one an agent would search first (user-facing behaviour → product, education rules or data → domain, how code is built → stack, how it runs live → operations, how the team works → process). The new ID is the next number after the highest in all area files (`grep -ho '^### D-[0-9]*' docs/agent/decisions/*.md | sort -V | tail -1`) and in *Removed IDs*.
- **Change a decision:** rewrite it in place in its file (same ID, new date) or replace it with a new entry; delete what no longer applies in the same commit, with no history note (D-433). A deleted ID goes into *Removed IDs* with its successor.
- Format of an entry: `### D-NNN — Title`, then status (accepted / open) · date · source, the decision, and `Reason:`.

---

## Removed IDs

Deleted IDs and the entries that now hold their rule (`—`: rule gone). Never reused.
- D-003 → D-388, D-411
- D-004 → D-398
- D-005 → D-389
- D-007 → D-398
- D-008 → D-389
- D-017 → D-527
- D-021 → D-529
- D-022 → D-116, D-024
- D-028 → D-450, D-478
- D-040 → D-127
- D-049 → D-411
- D-050 → D-451
- D-052 → D-478
- D-055 → D-048, D-411
- D-056 → D-388
- D-057 → D-398
- D-058 → D-412, D-480
- D-059 → D-478
- D-060 → D-388, D-412
- D-061 → D-414
- D-062 → D-088
- D-063 → D-415, D-483
- D-064 → D-388, D-415
- D-066 → D-165, D-512
- D-067 → D-413
- D-068 → D-414, D-048
- D-071 → D-484
- D-072 → D-497
- D-073 → D-478
- D-074 → D-388
- D-075 → D-389
- D-076 → D-389
- D-077 → —
- D-078 → —
- D-079 → D-398
- D-081 → D-411
- D-082 → D-165
- D-086 → D-413
- D-087 → D-391, D-496
- D-094 → D-388
- D-095 → D-497
- D-096 → D-391, D-496
- D-100 → D-411
- D-101 → D-411
- D-105 → D-125, D-450
- D-106 → D-125
- D-109 → D-125
- D-114 → D-400, D-484
- D-120 → D-041, D-042, D-044…D-047, D-054
- D-123 → —
- D-130 → D-426
- D-131 → D-426, D-416
- D-132 → D-426
- D-134 → D-411
- D-135 → D-426, D-508
- D-136 → D-426
- D-137 → D-411
- D-138 → D-508
- D-139 → D-363, D-227
- D-143 → —
- D-145 → D-363, D-147
- D-160 → D-459, D-159
- D-161 → D-654
- D-163 → —
- D-166 → —
- D-167 → D-339, D-470
- D-208 → D-452
- D-252 → D-406, D-468
- D-256 → D-466, D-380
- D-282 → D-153
- D-305 → D-367
- D-349 → D-016
- D-372 → —
- D-377 → D-456, D-466, D-470
- D-387 → D-410
- D-399 → D-450, D-478
- D-400 → D-484
- D-455 → D-454
- D-462 → D-515
- D-476 → D-467
- D-488 → D-499
