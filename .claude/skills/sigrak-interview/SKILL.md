---
name: sigrak-interview
description: Interview the SIGRAK owner in Indonesian with AskUserQuestion when a task needs choices only the owner can make — prepare the questions from the files, ask in short rounds with a recommended option first, then record every answer as a D-… entry in docs/agent/decisions/ and in the task file (interview table, plan, follow-up tasks). Use for new features, open questions in a task, reviews of owner material, or whenever scope, priority or a product rule is unclear.
---

# Owner interview

Rules: D-540 (this skill), D-433 and D-545 (how decisions are recorded), D-541 (the owner decides product, business, UI/UX, docs and release; the developer architecture and code; Tim Validasi curriculum data). Run it from the main session: `AskUserQuestion` needs the person in the conversation, so role agents prepare questions and the orchestrator asks them.

## 1. Prepare

- Read only what the task needs, and search the decision area files for what is already settled. Never ask what a decision, `docs/final/` or the owner's material already answers; never ask to confirm repository visibility (D-441).
- List the open choices. Each one: what has to be decided, why it matters, the options with their cost, and the option you recommend.
- Group them into rounds of at most four questions (the tool's limit), most important first.

## 2. Ask (in Indonesian)

- Questions and options in plain Indonesian, EYD V (`bahasa-indonesia-plain`, D-471): short, no programming terms, no English unless it is a product or file name.
- Each question stands on its own: the owner may see only the question dialog, so name the thing being asked about and give the reason in one sentence.
- 2–4 options per question; the recommended one first with `(Disarankan)` at the end of its label; a one-line description of what each option means and costs. `multiSelect` only when the choices can be combined.
- `header`: a chip of at most 12 characters (`Peran agen`, `Tingkat`, `Data`).
- After each round, summarise the answers in one or two lines in chat and say what the next round covers. Stop when every choice is answered; an answer "Other" with free text counts and may raise a follow-up question.

Example call:

```json
{"questions": [{
  "question": "Siapa yang menyetujui perubahan data kurikulum sebelum dipakai di aplikasi?",
  "header": "Persetujuan",
  "multiSelect": false,
  "options": [
    {"label": "Pemilik dulu, tim validasi menyusul (Disarankan)", "description": "Data bisa segera dipakai; tim validasi memeriksa ulang di konsol."},
    {"label": "Tim validasi saja", "description": "Lebih teliti, tetapi data menunggu sampai konsol validator selesai."}
  ]
}]}
```

## 3. Record

In the task's PR, before the session ends:

- **Decisions:** one `D-…` entry per settled rule, in the area file `DECISIONS.md` names, at the bottom; next free ID across all area files and *Removed IDs*. Format: `### D-NNN — Title`, then `Accepted · <date> · <task> · owner's choice (interview)`, the rule in English, `Reason:`. A changed decision is rewritten in place and what it replaces is deleted, with no history note (D-433).
- **Task file** (`docs/agent/tasks/<ID>-<slug>.md`, from `docs/templates/TASK.md` when new): a table *Interview answers* with round, question, answer, decision; then the plan and follow-up tasks with their tier (D-542).
- **Follow-up tasks:** rows in `BACKLOG.md` (or `PROGRESS.md` when next); `CONTEXT.md` when the stack or a convention changes; the owner's handbook when a decision changes it.
- Repository text stays English; quote the owner's Indonesian words only where the wording itself was decided (UI copy, labels). No names, emails or other personal data.
