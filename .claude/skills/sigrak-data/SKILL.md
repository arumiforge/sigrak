---
name: sigrak-data
description: Add, update or use public reference data in SIGRAK (regions, schools, postal codes, holidays and education calendars, curriculum subjects and CP, TKA frameworks, Dapodik reference lists) — SIGRAK's own copies in docs/data/ with a source block, importers keyed on the version, refreshes from Fondasi only on request. Use whenever SIGRAK needs such data or a set must be refreshed.
---

# Reference data

> Copied from Fondasi `.claude/skills/fondasi-data`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: no `fondasi-sync` and no `fondasi.lock` (D-401); SIGRAK's own copies in `docs/data/`; Fondasi is
> opened only for an update check. SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

- Where things are: `docs/data/` (curriculum, calendar, regulations, taxonomy, catalogs, schools, TKA; see
  `docs/agent/CONTEXT.md`). What came from Fondasi and in which version: `docs/drafts/fondasi-uptake.md`. How
  Fondasi builds and versions its sets (for reading its manifests): `docs/fondasi/data.md`.
- Each copied file keeps a `source` block naming the Fondasi set, version and SHA-256 (or the official source);
  SIGRAK's own codes and fixes stay and are recorded. The app imports with its own importer keyed on that version.
- New data or a refresh from Fondasi: only when a developer asks, with `docs/agent/fondasi-check.md` (compare
  Fondasi against the copy, bring changes in as a copy through a normal PR, never overwrite SIGRAK's changes).
- Only public data without personal data; official codes only (no invented codes); unverified data stays a draft.
  A converter or a written procedure rebuilds the file from its source; sources are untrusted (strict parsing).
- Boundaries (`batas-wilayah`, F-035): rules for maps, status line styles, credit and point-to-village hints in
  `docs/fondasi/data.md` "Using boundaries in apps"; maps follow D-437 (MapLibre + PMTiles, pupils at desa level).
- Licences go into `THIRD_PARTY_NOTICES.md`; ask before anything other than public government data,
  MIT/BSD/Apache/ISC/CC-BY.
