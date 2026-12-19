# RS-113 — Gemini free-tier re-check and the teacher AI model chain

- **Phase:** R (before launch, D-669)
- **Status:** review (the owner's console check is open)
- **Tier:** medium (D-542): the default models in code change
- **Owner:** igi/intelligent-tesla-f4mk8h
- **Agents and skills:** orchestrator, Explore (inventory), `backend`, `technical-writer` (if `docs/final` or `docs/handbook` name the old default), `qa` (review); skills `sigrak-session`, `sigrak-ai`, `sigrak-review`
- **Approver:** owner
- **Approving PR:** #227
- **Depends on:** RS-103 (D-669)
- **Can run in parallel with:** RS-91, RS-92, RS-46 part d, RS-130, RS-116 (none touch `config/ai.ts`, `app/integrations/` or `app/configuration/registry/ai.ts`)
- **Context budget:** medium (under 120K); the code inventory goes to a sub-agent, files read by excerpt (D-556)

## Goal

Re-check the Gemini free-tier limits and set the teacher AI model chain (`gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`) with its daily and per-minute limits as code defaults, so the owner can set the same values in the production console before launch.

## Read first

- `docs/agent/decisions/product.md`: D-012, D-023, D-315, D-669
- `docs/agent/decisions/stack.md`: D-117, D-128, D-684
- `.claude/skills/sigrak-ai/SKILL.md`, `docs/final/ai-provider-engine.md` (excerpts)

## Sources (checked by the owner on 2026-12-19; not searched again)

- aistudio.google.com/docs/rate-limits, /models, /deprecations, /pricing, /changelog (latest entry 2026-12-18), /openai, /api-errors, /terms, /available-regions; ai.google.dev/gemini-api/docs/models/gemini-3.8-flash; the owner's AI Studio Rate Limits dashboard.
- Free tier (RPM / TPM / RPD):

  | Model | RPM | TPM | RPD | Status |
  |---|---|---|---|---|
  | `gemini-helium` | 5 | 250K | 20 | stable, GA 2026-12-18 |
  | `gemini-3.8-flash` | 5 | 250K | 20 | stable |
  | `gemini-3.5-flash-lite` | 15 | 250K | 500 | stable, no deprecation date |

- "Rate limits are applied per project, not per API key." RPD resets at midnight Pacific time.
- 429 codes: `rate_limit_exceeded` (per minute or per second), `quota_exceeded` (daily), `too_many_requests`; HTTP 429 `RESOURCE_EXHAUSTED`.
- Free-tier content may be used to improve Google's products; Indonesia is not exempt (D-023: no pupil personal data in prompts). Indonesia is a supported region.
- Auto-routed old ids (must not appear in code or the console): `gemini-2.5-pro` and `gemini-3.7-flash` → `gemini-3.8-flash`; `gemini-2.5-flash` → `gemini-3.5-flash-lite`; `gemini-3.5-flash` → `gemini-3.6-flash`. Not on the free tier: `gemini-4-neon`, `gemini-4-carbon`, `gemini-3.1-pro-preview`.

## Interview answers

From the owner in the conversation on 2026-12-19; no new interview.

| Round | Question | Answer | Decision |
|---|---|---|---|
| — | Who picks the model | One automatic chain for every purpose, set by Tim SIGRAK in the console; teachers do not pick a model | D-684 |
| — | Chain order | `gemini-helium`, then `gemini-3.8-flash` when Helium's daily quota is used up, then `gemini-3.5-flash-lite` (largest daily quota) as the last fallback | D-684 |
| R1 (2026-12-19, AskUserQuestion) | A teacher with several keys gets a daily 429 on `gemini-helium` with key A: where next | Helium on the teacher's other keys first; down to `gemini-3.8-flash` only when Helium's daily quota is used up on every key, then `gemini-3.5-flash-lite` (recommended option) | D-684 |
| — | Other models | None: models below Gemini 3.8 Flash in capability are left out, except `gemini-3.5-flash-lite` as the last fallback; `gemini-4-hydrogen` is not used (Helium chosen) | D-684 |

## Output

- `config/ai.ts` (and the AI integration code it feeds, if needed): default chain per purpose, `ai.daily_limit_per_key` defaults, per-minute limits, the daily-429 switch; Japa tests
- `docs/agent/decisions/stack.md`: D-117 rewritten in place, D-684
- Docs and skill text that name Gemini 3.8 Flash as the default
- This file: the owner's console checklist (Indonesian)

## Done when

- [x] Code defaults: chain `['gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']` per purpose; daily limits 20 / 20 / 500; per-minute limits 5 / 5 / 15 where kept
- [x] A daily 429 (`quota_exceeded`) moves to the next model; a per-minute 429 waits per the existing cooldown; tests for the chain order and the daily switch
- [x] No auto-routed, preview, paid-only or shut-down id in code, seeders, tests or docs
- [x] D-117 rewritten; docs and the `sigrak-ai` skill updated
- [x] `qa` review in the PR body
- [ ] Console checklist written (done); the owner sets the production values (open, after deploy)

## Daftar periksa konsol (pemilik, produksi)

Pemilik mengerjakan ini sendiri di konsol produksi, **setelah PR ini di-deploy** (nilai bawaan baru ikut rilis). Agen tidak masuk ke mana pun dan tidak mengubah nilai produksi.

1. Buka **Konsol → Model AI**. Setiap tujuan harus memakai daftar model persis dengan urutan ini:

   | Pengaturan | Nilai |
   |---|---|
   | `ai.purpose.demo.models` | `["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]` |
   | `ai.purpose.document_long.models` | `["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]` |
   | `ai.purpose.document_short.models` | `["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]` |
   | `ai.purpose.game_content.models` | `["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]` |
   | `ai.purpose.repair.models` | `["gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]` |

   Nilai ini adalah nilai bawaan. Jika suatu tujuan menampilkan daftar lain (pernah diubah di konsol), ganti dengan daftar di atas lewat **Ringkasan perubahan**. Konsol lalu menghapus nilai simpanan itu dan memakai nilai bawaan. Itu wajar.
2. Buka **Konsol → Pengaturan**, cari `ai.daily_limit_per_key`. Kolom ini hanya bisa dilihat di editor (daftar objek, D-589). Pastikan isinya tiga baris berikut:

   | Model | Batas per kunci per hari |
   |---|---|
   | `gemini-helium` | 20 |
   | `gemini-3.8-flash` | 20 |
   | `gemini-3.5-flash-lite` | 500 |

   Jika isinya lain, berarti ada nilai simpanan lama. Jangan diubah sendiri; beri tahu agen agar dibuatkan tugas untuk menghapus nilai simpanan itu.
3. Periksa bahwa tidak ada baris konsol (model per tujuan, batas harian, uji model) yang memuat:
   - id yang dialihkan otomatis oleh Google: `gemini-2.5-pro`, `gemini-3.7-flash`, `gemini-2.5-flash`, `gemini-3.5-flash` (tanpa `-lite`);
   - id pratinjau (berisi `preview` atau `exp`), misalnya `gemini-3.1-pro-preview`;
   - id yang hanya untuk paket berbayar: `gemini-4-neon`, `gemini-4-carbon`;
   - id yang tidak dipakai: `gemini-4-hydrogen`;
   - id yang sudah dihentikan Google (lihat halaman *deprecations* AI Studio).
4. Di **Konsol → Model AI**, tekan **Uji** pada tiap tujuan dengan kunci Tim SIGRAK. Semua harus menjawab.
5. Beri tahu agen setelah selesai. Agen lalu menandai RS-113 selesai.

## Next session

Only the owner's console check is left: after #227 is deployed, the owner works through *Daftar periksa konsol* above and tells an agent, which then sets this task to `done`, fills the console line in *Result* and deletes the PROGRESS row. No code work remains.

## Result

- **Code:** chain `['gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']` for every purpose, `ai.daily_limit_per_key` 20 / 20 / 500 (`config/ai.ts`, `app/configuration/registry/ai.ts`). `gemini_provider.ts` reads `quota_exceeded` as a daily limit; `key_selector.ts` and `ai_gateway.ts` switch per D-684 (other keys on the same model first, then the next model; a key out for the day is eligible again on the next model; a pre-skipped key costs no attempt; a per-minute 429 never changes the model; a key with an open circuit neither holds nor moves the step). Cooldowns store their kind; an old-format cooldown with more than an hour left reads as daily, so the deploy day switches too. A step that fails after a daily switch reports its own last error, not `no_usable_key`.
- **Tests:** `tests/functional/ai_gateway.spec.ts`, `tests/unit/gemini_provider.spec.ts`; lint, typecheck and the AI, configuration and staging seed specs pass.
- **Docs:** D-684, D-117 rewritten, D-128 aligned; `sigrak-ai` skill; `docs/final/ai-provider-engine.md` (attempt limit across the chain), `research-digest.md`, developer handbook §7.2–7.3, settings inventory, PDF mirrors; demo and staging seeders.
- **Review:** `qa` (medium tier), report in the PR body.
- **Console:** open, the owner sets the production values after deploy.
- **Noted, not in scope:** `tests/functional/configuration/system_entries.spec.ts` leaves 2 staff users, so `staging_seed.spec.ts` fails after it in one process (order-dependence that predates this task; RS-138). No OpenAI-compatible teacher adapter exists, so there is no 429 mapping there.
