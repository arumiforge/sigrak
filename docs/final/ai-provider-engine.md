# AI Provider Engine

- **Status:** final (approved 2026-10-31, D-123)
- **Task:** P1-04
- **Last updated:** 2026-11-27 (old stack removed, new stack named where it matters, D-388, D-407; chatbot pointer D-393, D-394; earlier: console model settings and adapters D-315, D-326; job uniqueness D-451; assessment privacy D-213, D-295, D-333, D-347, D-350, D-369, D-370)
- **Sources:** [`Konsep_Awal_Produk_SIGRAK.md`](../sources/Konsep_Awal_Produk_SIGRAK.md), [`Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md`](../sources/Catatan_Pengembang_Aplikasi_Lama_Design_System_Data_dan_AI.md)
- **Facts checked on 2026-10-30** against Google's [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), [troubleshooting](https://ai.google.dev/gemini-api/docs/troubleshooting), [API errors](https://ai.google.dev/gemini-api/docs/api-errors), [Gemini API Additional Terms](https://ai.google.dev/gemini-api/terms), and [Google APIs Terms](https://developers.google.com/terms) pages.

## Purpose

This document specifies the one layer that talks to AI providers: teachers' Gemini keys, key selection with round robin and failover, error handling, retries, duplicate-request safety, and usage logs. It is for developers. The content engine calls this layer through one interface, as described in [`content-engine.md`](content-engine.md).

## Scope: Gemini free tier only

SIGRAK supports **only Google Gemini API keys, and is designed for the free tier** (unpaid quota) (D-023). Keys from other AI providers are not accepted from teachers. Paid-tier Gemini keys work technically, but nothing is designed around them. The `AIProvider` interface stays, because it keeps the Gemini code isolated and lets tests use a fake.

**Console providers for Tim SIGRAK (D-326).** Besides Gemini, the AI layer gets two adapters for Tim SIGRAK's own work: **OpenAI-compatible** (base URL, key, model; covers OpenAI, OpenRouter, DeepSeek) and **Anthropic**. In the console an admin can test a key of any of these providers and pick them as model or fallback per purpose (see [Models and requests](#models-and-requests)). Teacher keys stay Gemini only (D-023); teacher keys from other providers are deferred to usulan-02, after every template has been tested per provider. Before a purpose that runs on teachers' generations uses a Tim SIGRAK key, the owner decides who pays for it.

**Chatbot is separate (D-393, D-394).** The chatbot runs on the owner's OpenAI-compatible keys and is not part of content generation; this document does not cover it.

Designing for the free tier means:

- **Low, per-project limits.** Every generation uses as few calls as possible. Steps are merged where output size allows. There are no background pings, no automatic regeneration, and no speculative calls.
- **Stable models only.** Preview and experimental models have tighter limits, and Google's terms forbid using them in production.
- **Data you send may be read by people.** See [Privacy rules](#privacy-rules).
- **Adults only.** Gemini's terms require API users to be 18+, and forbid using the API in a service directed to, or likely to be used by, people under 18. SIGRAK's AI users are teachers. The TKA exam site that students use never calls the AI (D-027).

## Goals

1. Every content feature uses the same AI path. Logging, retries, key rotation, and output checks live in one place.
2. If Google changes its API, only the Gemini adapter changes. Adding another provider later does not touch content code.
3. Teachers' keys never leave the server and never appear in logs.
4. Retries never run blindly. They never retry what cannot succeed, and they never silently double a request's cost.

## Key facts about Gemini quotas

- **Rate limits apply per Google Cloud project, not per API key.** Two keys from one project share one quota.
- Limits are measured as requests per minute (RPM), input tokens per minute (TPM), and requests per day (RPD), **per model**. They depend on the project's usage tier (Free, Tier 1–3).
- **The daily quota (RPD) resets at midnight Pacific time.** In WIB that is 14:00 while the US is on daylight time and 15:00 otherwise.
- Free-tier eligibility, billing, and restrictions are evaluated **per project**. A new key in a restricted project does not help.
- `models.list` only proves that a key exists. It does **not** prove the project can run inference (tier or billing problems still fail), so a key test must make a tiny generation call.
- Gemini 3.6 and later ignore `temperature`, `top_p`, and `top_k`, and Google says they will start returning 400 for them. Templates must not set them.

| Teacher's keys | Effective quota |
|---|---|
| 3 keys from 1 project | One shared quota |
| 3 keys from 3 projects | Three separate quotas, one per project |
| 3 keys from 3 accounts/projects | Separate quotas, each by its own tier |

**Terms of use and risk (D-023).** Google's API terms say users "will not attempt to circumvent" documented API limits. On the free tier, rotating several projects owned by one teacher effectively multiplies that teacher's free quota, so Google could treat it as circumvention and restrict or suspend those projects or accounts. The owner decided to keep multi-key rotation, **with the risk carried by the teacher**:

- Adding a second (or later) key requires ticking a consent box: "Saya memahami bahwa memakai beberapa project untuk menambah kuota gratis dapat melanggar ketentuan Google, dan Google dapat membatasi atau menangguhkan project saya."
- The key page and the help text repeat this plainly. Every key must come from a project the teacher personally owns.
- SIGRAK never creates Google projects or keys for teachers, never suggests making extra accounts, and never shares keys between teachers.

## Architecture

The owner's proposed tree is kept, with one change: education-specific parts (templates and the generation pipeline) move to the content module (see [`content-engine.md`](content-engine.md#template-anatomy)). That keeps the AI layer free of education logic. The parts below are logical components; file layout and naming follow the stack docs that come in R4.

```
AI module
├── AIProvider (contract)        # generate(AIRequest): AIResponse, throws AIException
├── Data
│   ├── AIRequest                # purpose, system + content parts, JSON schema, limits, timeout, trace ids
│   ├── AIResponse               # parsed JSON/text, finish reason, tokens in/out, model, latency, credential id
│   └── AIErrorClass             # enum, see Error handling
├── Providers: Gemini
│   ├── GeminiProvider           # AIRequest → generateContent body; response/error → AIResponse/AIErrorClass
│   └── GeminiClient             # thin HTTP client; key passed per call
├── Providers: OpenAICompatible  # console only, Tim SIGRAK keys (D-326)
├── Providers: Anthropic         # console only, Tim SIGRAK keys (D-326)
├── Key manager
│   ├── ApiKeyManager            # add, test, disable, delete; the encryption boundary
│   ├── KeySelector              # round robin + filters + sticky per generation
│   └── KeyHealthChecker         # state changes: cooldown, circuit breaker, invalid
├── PromptDataGuard              # blocks student personal data from reaching a prompt
├── AIGateway                    # the only entry point used by the content module: select key → call → classify → retry/failover → log
└── UsageLogger                  # writes ai_usage_logs

Generation jobs: Generate{Rpm,BankSoal,Lkpd,QuizBattle,TkaPackage}, ReviseSection
                                 # one job per content type (D-024), all using GenerationRunner
```

**Why our own client and not a framework AI SDK** (accepted, D-116). The choice was made for the previous stack, whose first-party AI SDK was aimed at agents with one configured key per provider; the reasons still hold. Our core needs are to choose a different key for each call, to read raw HTTP status and error details for classification, and to control retries ourselves. A thin HTTP client makes those explicit and easy to test. The `AIProvider` interface keeps the choice reversible: an SDK can later become the transport inside `GeminiProvider` without touching callers.

## Keys

**Ownership (D-012, D-023).** Keys are Gemini free-tier keys that belong to a teacher (`user_id`), never to a school, and teachers' generations use no platform key. Tim SIGRAK's own keys exist only for the console test button and Tim SIGRAK's own work (D-315, D-326), and a teacher-facing purpose uses one only after the owner decides who pays. A principal needs no key unless they make content. Default limit: 5 keys per teacher (config). The second and later keys need the consent described above.

**Adding a key** (*Kunci AI Saya*, also asked inline the first time a teacher uses an AI feature):

1. The teacher pastes the key and enters a **project name** (required) and optionally the **Google account** it came from. Both are labels typed by the teacher, because a key does not reveal its project.
2. The server makes a tiny test generation. If it passes, the key is saved as `active`. If it fails, the teacher sees the reason in plain words and nothing is saved.
3. If the same key is already saved (same fingerprint), it is rejected.
4. If the project name matches an existing key, the teacher gets a warning: "Kunci dari project yang sama berbagi kuota, jadi tidak menambah batas pemakaian."
5. For the second and later keys, the consent box (Terms of use and risk) must be ticked, and the time of consent is stored.
6. A help page walks through making a key in Google AI Studio with a Gmail account (or belajar.id if the domain admin allows AI Studio). It explains free-tier limits, the daily reset time in WIB, and that Google may read free-tier prompts.

**Storage and transport.**

- The secret is stored in `ai_credentials.secret` encrypted with the app's secret key (key rotation keeps older secrets readable). A fingerprint (`HMAC-SHA256(secret, app key)`) detects duplicates, and `secret_last4` is kept for display.
- **Write-only.** The secret is never sent to the browser (Inertia props carry labels, last four characters, and status only) and never decrypted outside `ApiKeyManager`/`GeminiClient`.
- Sent as the `x-goog-api-key` header, **never** in the URL query string (the legacy app put it in the query string).
- It is never logged. HTTP client logging excludes headers, and error reports (GlitchTip, D-403) strip the `x-goog-api-key` header.
- Authorization: only the owner's generations may use a key. Principals, operators, supervisors, and staff can see that a teacher has keys and their status, never the secret.

**Key states**

| State | Meaning | Selectable | Leaves the state by |
|---|---|---|---|
| `active` | Healthy | Yes | Errors (below) |
| cooling down (per model) | Hit a rate limit on one model | Not for that model, until `until` | Time passes |
| circuit open | Repeated transient failures | No, until the window ends, then one probe | A successful probe closes it; a failed probe reopens it with double the window |
| `invalid` | Key rejected, project restricted, billing/credits issue | No | Teacher fixes it and presses "Uji lagi" |
| `disabled` | Teacher switched it off | No | Teacher switches it on |

Cooldowns are kept **per (key, model)** because quotas are per project per model: one model's daily limit does not block another. They live in Redis with a TTL and are mirrored to `ai_credential_cooldowns` so the key page can show "Kuota harian habis sampai pukul 14.00".

## Key selection

The algorithm combines round robin, health filtering, cooldown, failover, circuit breaker, and sticky selection:

```
select(user, model, generation):
    if generation.pinned_key is usable for model:          # sticky selection
        return generation.pinned_key
    candidates = user's keys ordered by id
                 where state = active
                   and not cooling down for model
                   and circuit closed (or half-open with its probe slot free)
    if candidates is empty:
        fail NoUsableKey(earliest_available_at)             # teacher sees when to retry
    i = INCR redis "ai:rr:{user_id}"  mod  len(candidates)  # round robin
    key = candidates[i]
    generation.pin(key)
    return key
```

- **Sticky selection.** All steps of one generation use the pinned key, so a multi-step RPM is made by one project and one model family. The pin changes only on failover.
- **Failover.** When an attempt fails with a failover-class error, the key's state is updated first. Then `select` runs again, excluding that key, and the new key is pinned.
- **Concurrency cap.** At most 2 running generations per teacher (a Redis concurrency limit), so one teacher cannot burn all their own quota with parallel jobs.

## Error handling

The Gemini error is classified once in `GeminiProvider`, and the gateway acts on the class.

| Signal | Class | Retry same key | Fail over | Key state change | Teacher sees |
|---|---|---|---|---|---|
| 429, per-minute limit | `rate_limited` | Once, if the suggested retry delay is ≤ 20 s | Yes (otherwise), to another key on the same model; never to another model | Cool down (key, model) for the retry delay, else 60 s | Nothing, unless every key fails |
| 429, per-day limit | `rate_limited_daily` | No | Yes, to the next usable key on the same model; to the next model in the chain once every usable key has spent that model's daily quota (D-684) | Cool down (key, model) until next midnight Pacific | Key page: "Kuota harian project … habis sampai pukul …" |
| 400 `INVALID_ARGUMENT` | `bad_request` | No | **No** (another key will not fix a bad request) | None | "Belum berhasil dibuat. Tim Sigrak sudah diberi tahu." Error reported to the team |
| 400 `FAILED_PRECONDITION` (billing, free tier unavailable in region) | `project_unavailable` | No | Yes | `invalid` | Key page explains, with a link to AI Studio |
| 401 / 403 `PERMISSION_DENIED` (bad, leaked, or blocked key; restricted project) | `key_invalid` | No | Yes | `invalid` | Notification: "Kunci AI '…' tidak bisa dipakai lagi" |
| 402 (prepaid credits used up; paid projects only, should not occur on free tier) | `project_unavailable` | No | Yes | `invalid` | Key page explains |
| 404 model not found | `model_unavailable` | No | Next model in the purpose's list, same key | None | Nothing |
| 408, 500, 503 | `transient` | Up to 2 times, backoff 1 s → 2 s + jitter | Yes, after that | Counts toward the circuit breaker | Nothing, unless every key fails |
| 504 or client timeout | `timeout` | Once (see duplicates) | Yes, after that | Counts toward the circuit breaker | Nothing, unless every key fails |
| Blocked: `safety`, `prohibited_content`, `blocklist`, `recitation`, `spii`, … | `blocked` | No | No | None | "Isi yang diminta tidak bisa dibuat. Ubah topik atau catatan, lalu coba lagi." |
| Invalid JSON, schema mismatch, `MAX_TOKENS` | `malformed_output` | Goes to `OutputRepairer` | No | None | Only if repair fails |

To verify against real responses during implementation:

- How to tell per-minute from per-day 429s. Google's error doc lists three codes under HTTP 429 `RESOURCE_EXHAUSTED`: `quota_exceeded` (daily), and `rate_limit_exceeded` or `too_many_requests` (per minute or per second). SIGRAK treats a 429 whose quota id in the error details (`QuotaFailure`) names a per-day limit, or whose code is `quota_exceeded`, as daily; any other 429 is per minute and uses the suggested delay (`RetryInfo.retryDelay`). What is left is to confirm this against a real response.
- The exact status names for `generateContent`.

**Budgets.** At most 4 attempts per step across all keys, and at most 5 minutes per step. When the budget is spent, the step fails with the most useful message seen. For example, if every key is cooling down, the message names the earliest time to retry. The attempt limit, `max_attempts_per_step` (default 4), counts every real call across the whole model chain. For instance, with 2 keys, daily 429s on `gemini-helium` and `gemini-3.8-flash` use all 4 attempts before `gemini-3.5-flash-lite` is tried. Later steps skip keys already out for the day without spending an attempt.

**Circuit breaker** (per key; config values):

- It opens after 5 consecutive `transient`/`timeout` failures within 10 minutes and stays open for 5 minutes.
- After that one probe request is allowed. Success closes the circuit and resets the counter. Failure reopens it with double the window, up to 1 hour.

**Health checks.**

- Every key is tested on add, and when the teacher presses "Uji kunci" or "Uji lagi".
- Otherwise health comes from real traffic. There are no scheduled pings, because each ping is a real generation that spends the teacher's quota.

## Timeouts and duplicate requests

Gemini's `generateContent` has no idempotency key. A call that times out on our side may still have finished, and been billed, on Google's side. The rules:

1. **Client timeout per purpose** is generous (for example 180 s for long RPM steps, 90 s otherwise), and the job timeout and the queue's job lock are set above it.
2. **On timeout, retry once on the same key before failing over.** Any duplicate cost stays on the same project, and the sticky selection holds.
3. **Every attempt is logged** with its attempt number, so duplicates are visible in usage history.
4. **A step's result is accepted exactly once.** `generation_steps` is unique on (`generation_id`, `step_key`) and moves `running → succeeded` with a compare-and-set, so a late duplicate cannot overwrite an accepted output.
5. **No queue-level retries.** Every generation job runs with a single attempt and is unique per generation id: at most one job of a generation waits in the queue and at most one runs (D-451). Uniqueness ends when processing starts, because a uniqueness that lasts until the job finishes would stop a job from re-dispatching itself for the next step. Retries happen inside the gateway under the rules above. On resume, steps already marked `succeeded` are skipped.
6. **Double clicks.** The *Buat* button sends a client token (UUID). `generations` is unique on (`user_id`, `client_token`), so a double submit creates one generation.
7. **Crashed workers.** A scheduled sweeper finds steps stuck in `running` longer than timeout + margin, marks the attempt `unknown` in the log, and resumes the generation from that step. A possible duplicate cost is logged.

## Models and requests

- Each **purpose** (for example `document_long`, `document_short`, `game_content`, `repair`) has an active model and an ordered fallback list. Templates name a purpose, never a model. An admin sets these per purpose (not per template) in the console and they are stored in the database; the app config holds only the starting values. Every change is logged (D-315, amends D-117). The console's test button calls the model with a Tim SIGRAK key, never a teacher's key. The model chain and its limits are below.
- Structured output: `responseMimeType: application/json` with the template's output schema in the JSON-schema field the current API version supports.
- Do not send `temperature`, `top_p`, or `top_k` (see Key facts).
- Teacher notes and curriculum text go inside clearly delimited data blocks. Instructions come only from the template. Output is accepted only through schema validation. These are the prompt-injection guards.

### Model chain and free-tier limits

Every purpose uses one automatic chain of stable text-out models, set by Tim SIGRAK in the console; teachers never pick a model (D-117, D-684):

1. `gemini-helium` (Gemini Helium) first.
2. `gemini-3.8-flash` (Gemini 3.8 Flash) when Helium's daily quota is used up.
3. `gemini-3.5-flash-lite` (Gemini 3.5 Flash-Lite), the last fallback, with the largest daily quota.

**Switching rule.**

- The gateway walks the chain one model at a time. On each model it picks keys by the key-selection rules above.
- A daily limit on a key (a per-day 429, or the key's `ai.daily_limit_per_key` count reached) moves to the teacher's next usable key on the same model.
- Only when the model's daily quota is used up on every usable key does the step move to the next model, and every key is tried again there.
- A per-minute 429 follows its row in the error table (same-key retry or a cooldown and another key) and never changes the model.

**Free-tier limits**, checked on 2026-12-19 in Google's AI Studio docs and the AI Studio Rate Limits dashboard. They apply per Google Cloud project and per model, and RPD resets at midnight Pacific.

| Model | RPM | TPM | RPD |
|---|---|---|---|
| `gemini-helium` | 5 | 250K | 20 |
| `gemini-3.8-flash` | 5 | 250K | 20 |
| `gemini-3.5-flash-lite` | 15 | 250K | 500 |

**Settings** (console, D-315):

- `ai.purpose.<purpose>.models`: the chain; default `[gemini-helium, gemini-3.8-flash, gemini-3.5-flash-lite]` for every purpose.
- `ai.daily_limit_per_key`: requests per key per model per day (D-128); default `{gemini-helium: 20, gemini-3.8-flash: 20, gemini-3.5-flash-lite: 500}`.
- Per-minute limits are not configured per model in code. A per-minute 429 is handled by the error classification and the cooldown.

Only stable models go into the chain. Ids that Google routes to another model, and preview, paid-only, or shut-down ids, never appear in code or the console (D-023, D-684). The limits are re-checked before launch and whenever Google changes them.

## Queues and progress

- BullMQ queues on Redis: `ai` (generation), `exports` (PDF/DOCX/HTML), `default`. Each runs in its own worker process (`worker-ai`, `worker-exports`, `worker-default`, D-388), so long AI calls never block exports or mail.
- **One job type per content type** (D-024): `GenerateRpm`, `GenerateBankSoal`, `GenerateLkpd`, `GenerateQuizBattle`, `GenerateTkaPackage`, plus `ReviseSection`. Each declares its own step plan, timeouts, and progress labels, and delegates the mechanics to the shared `GenerationRunner`. A job runs one pending step, then re-dispatches itself until the generation is done, so each run stays short and resumable.
- Generation status: `queued → running (step i of n) → succeeded | failed | cancelled`.
- While the page is open, the UI shows live progress through server-sent events (Transmit, D-388), and a database notification arrives in *Kabar* when the generation finishes (D-152).

## Privacy rules

Free-tier prompts and responses are used by Google to improve its products, and human reviewers may read them. Google's own terms say not to submit sensitive, confidential, or personal information to unpaid services. So:

1. **No student personal data ever goes into a prompt:** no names, NISN, birth dates, attendance, notes, or individual scores tied to an identity. `PromptDataGuard` checks every request built from school data, and generation code receives student data only in the forms allowed below.
2. **Report description drafts** (Asesmen > Rapor) send only per-TP mastery levels for an anonymous student ("Murid A"). The real name is merged in after generation, on our server.
3. **The teacher's note** field shows a hint: "Jangan tulis nama atau data pribadi murid." (D-210) Notes are free text, so this is guidance, not a guarantee.
4. **Curriculum data, teacher answers, and generated content** are fine to send. They hold no personal data.
5. The exam site (TKA) holds student credentials and answers and **never** calls the AI.
6. **Catatan wali kelas drafts** use attendance counts, note types, and per-TP results only, never names or personal data; the homeroom teacher edits and approves (D-213).
7. **Kelompok belajar** per TP reaches the next RPM wizard as group counts only (perlu bimbingan, cukup, siap pengayaan), never names (D-295).
8. **Assessment AI** makes instruments, tags misconceptions, and drafts feedback from class patterns (D-347). Names on paper are read by text recognition on the teacher's device and matched to the roster there. Pindai LJK reads the bubbles in the teacher's browser with a JavaScript OMR library; only answers and confidence reach the server, and photos are not uploaded (D-369). Handwritten Uraian/Isian answers are read on the phone; only the answer text, tagged with a `nomor absen-nomor soal` code (for example `12-3`) and without the name, goes to the AI with the key or rubric. The AI suggests a score and feedback, the teacher decides, and SIGRAK maps the code back to the student (D-370, target P5-08 after Pindai LJK).
9. **Sensitive results** (social-emotional, special needs, interest or talent) are never sent to the AI (D-350).
10. **Local context** (*Konteks Daerah*): the AI uses only items from the school's profile and the reviewed seed list, and the teacher confirms them; it never invents local facts (D-333).

## Usage logs and visibility

`ai_usage_logs` gets one row per attempt: user, school, key id (never the key), generation, step, attempt number, model, purpose, error class, HTTP status, input/output tokens, latency, and time. Prompt and response text are **not** logged. The specification and accepted outputs on the generation are enough to rebuild and debug.

| Who | Sees |
|---|---|
| Teacher | *Kunci AI Saya*: each key's status, cooldowns, last success, daily counts, recent failures with plain reasons |
| Principal | Per-teacher totals: generations made, failures caused by key problems. No keys, no per-key detail |
| Tim SIGRAK | Errors by class and template and queue status in the internal console (`admin.`), errors in GlitchTip (D-403). The console's model-per-purpose change log (D-315) |

Retention (D-118): detailed rows for 1 month, monthly aggregates kept.

## Testing

- A **fake provider** implementing `AIProvider`, with scripted responses and error sequences. Feature tests (Japa, D-388) cover selection, sticky pinning, every row of the error table, cooldown expiry, the circuit breaker, and the duplicate rules.
- **Contract tests** for `GeminiProvider` against recorded Gemini responses (success, 429 per-minute and per-day, 400, 403, 503, blocked, malformed).
- One **opt-in live smoke test** with a real key, never in CI.

## Open questions

- [ ] Confirm against a real response the 429 fields that separate per-minute from per-day limits. Google's error doc lists `quota_exceeded` (daily) and `rate_limit_exceeded` or `too_many_requests` (per minute) under 429 `RESOURCE_EXHAUSTED`, and SIGRAK already treats a per-day quota id or `quota_exceeded` as daily.
- [x] Usage-log retention: 1 month (D-118).
- [x] Backup (*cadangan*) keys: yes, used only when every normal key is unavailable (D-119).
- [x] Model chain `gemini-helium` → `gemini-3.8-flash` → `gemini-3.5-flash-lite` with its free-tier limits (D-117, D-684); checked 2026-12-19, re-checked before launch.
