---
name: sigrak-feedback
description: Design, review or audit how SIGRAK gives feedback — toasts, undo toasts, inline form errors with an error summary, confirmation dialogs and bottom sheets, page banners, result pages — on desktop and phone (long pages, on-screen keyboard, sticky headers, chat widgets). Use when building or changing any message, confirmation or error, when users miss messages, when auditing existing pages, or when a feedback PRD or a team audit guide is asked for.
---

# Feedback (toast, undo, inline errors, dialogs, banners)

> Copied from Fondasi `.claude/skills/fondasi-feedback`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths and components; optimistic UI, autosave and undo as standard patterns (D-501);
> changes to the standard go into SIGRAK's copy, not Fondasi.
> SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

The standard is `docs/fondasi/feedback.md` (tiers 0–5, placement, copy, accessibility, audit checklist). Apply it; do
not restate it here. To change it for SIGRAK, edit that copy (marked **SIGRAK:**, listed in `docs/fondasi/README.md`,
with a `D-…` decision when a rule's meaning changes). SIGRAK's components: Sonner toasts
(`inertia/components/ui/sonner.tsx`, `inertia/components/flash_toasts.tsx`), undo (`inertia/components/patterns/undo.ts`,
button "Urungkan"), Vaul bottom sheets, form fields (`inertia/components/patterns/form_field.tsx`).

Optimistic updates, autosave, undo and conflicts (D-501) follow the mapping in `docs/fondasi/feedback.md`
("SIGRAK: optimistic changes, autosave and undo") and the patterns in `docs/final/interaction-patterns.md`: a visible
optimistic change needs no toast, a rollback shows its reason at the item, autosave reports in place, one undo toast per
action (also for bulk actions).

## Pick the output

| The request | Deliver |
| --- | --- |
| A feature with messages (most common) | Map every event to a tier in the plan, build it with SIGRAK's components, test at 360/1280 px, keyboard, screen reader |
| "Messages are missed / covered" | Reproduce on a 360 px phone with the keyboard open and on a long page; fix placement, focus and tier; before/after screenshots |
| An audit of existing pages | A table per page: event, current component, correct tier, problem, fix, owner (design/frontend/QA); then the fixes as small PRs |
| A PRD or team guide | A document in `docs/drafts/` (English; Indonesian only if it is for users or the owner's guides): background, tier matrix with SIGRAK's real events, placement for SIGRAK's layout, copy examples, acceptance criteria per tier, audit checklist, roles. No code unless asked |

## Checks that are easy to miss

- Toast for a permanent delete, a form error, or anything the user must act on → wrong tier.
- Completion of a long flow in a modal → it must be a result page with URL, proof and print.
- Auto-dismiss without pause on hover/focus, or an undo the keyboard cannot reach in time.
- Enter confirming a destructive dialog; initial focus on the destructive button.
- Toast placement colliding with the chat widget, bottom navigation, sticky header or keyboard.
- Flash message lost after a redirect (Inertia flash → toast, D-389).
- One event showing two components; more than 3 toasts stacked.
- Copy that says "Terjadi kesalahan" without what to do next (`bahasa-indonesia-plain`).
- A success toast for an optimistic change the user can already see; a toast for every autosave.
- An optimistic change that fails silently, or a rollback without the reason next to the item.
- Undo toasts per item in a bulk action instead of one; an undo the server cannot honour.
- Feedback motion (toast entry, shake on error) that still moves under `prefers-reduced-motion`.
