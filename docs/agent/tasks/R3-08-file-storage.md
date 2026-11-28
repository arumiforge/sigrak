# R3-08 — App files on R2 and the VPS volume

- **Phase:** R3
- **Status:** done
- **Owner:** r3/r3-08-storage
- **Depends on:** —
- **Can run in parallel with:** the other wave tasks in `R3-00-infrastructure-plan.md`

## Goal

D-400 and Fondasi `docs/storage.md`: two disks in the app. `private` = local named volume on the VPS for files with pupils' personal data (evidence, imports, exports with names), `public`/`r2` = S3-compatible R2 for non-personal files (public Kabar images, generated non-personal assets), selected by purpose in one storage service, never by the caller choosing a bucket. Settings from env first, then the admin panel (F-005, D-431; R2-03 integration settings may already hold R2 keys: reuse them). Signed short-lived URLs for private downloads through the app (auth checked), never a public path. Local and CI use the local disk for both. Use `@adonisjs/drive` (flydrive) if not yet installed.

## Read first

- `CLAUDE.md`, `docs/agent/CONTEXT.md`, `docs/agent/tasks/R3-00-infrastructure-plan.md` (rules for parallel work and shared contracts)
- The decisions named above in `docs/agent/DECISIONS.md` and the guides in `docs/server/` named here
- Fondasi (read-only clone at `/home/user/arumiforge/fondasi`, or `git clone --depth 1 https://github.com/arumiforge/fondasi`): `.claude/skills/fondasi-server/SKILL.md`, `docs/server-playbook.md`, `docs/app-contract.md`, `server/templates/`. Never write to Fondasi.

## Local environment

Tests: `DB_DATABASE=sigrak_test_r308`, a private Redis `redis-server --port 16580 --save '' --appendonly no --daemonize yes` with `REDIS_PORT=16580`, `PORT=3480`. Docker: project names `r3-08-*`, host ports `18800`–`18899`. Stop only what you started, by PID or project name.

## Output

`config/drive.ts`, `app/services/storage*`, `start/env.ts` lines for storage, tests, a section in `docs/server/compose-and-processes.md` is R3-03's: put the env list in this task's Result instead

## Done when

- [x] A test proves personal-data purposes can never land on R2 and that private downloads need an authorised user
- [x] Works against MinIO locally as an R2 stand-in (record the run)
- [x] lint, typechecks, prettier, `pnpm test`, `node ace build` pass

## Result

Done 2026-11-28 on `r3/r3-08-storage`. Follows D-484 (sent mid-task by the coordinator): personal-data files go to an S3 bucket in Indonesia, not a VPS volume.

**What was built**

- `@adonisjs/drive` 4.0.0 with `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` 3.1178.0, all pinned exactly. The provider is registered in `adonisrc.ts`.
- `config/drive.ts`: local folders for both disks (development and CI), plus the env values of each disk (`envDisks`). The storage service builds the S3 disks itself, because the public disk can follow the console at run time.
- `app/services/storage/`
  - `purposes.ts`: the purpose is the only way to choose a disk. Personal purposes (`evidence`, `import`, `export`, `help_attachment`) always use `private`; `announcement_image` (publicly readable) and `generated_asset` use `public`. A purpose marked both personal and public fails at load.
  - `settings.ts`: where each disk lives. `private` reads env only (`STORAGE_PRIVATE_DRIVER=s3` or the local folder). `public` takes env first, then the console bucket (the R2-03 `storage` integration, D-431), then the local folder. `guardPrivate` refuses a private bucket on an `*.r2.cloudflarestorage.com` endpoint, or one that shares the public bucket without separate, non-nested prefixes. With `s3` set but keys missing, it throws instead of quietly falling back to the folder.
  - `storage.ts`: `putFile`, `putLocalFile`, `readFileBytes/Stream`, `fileMetaData`, `fileExists`, `deleteFile`. Keys are `<folder>/[s<schoolId>/]YYYY/MM/<uuidv7>.<ext>`, never a name; `isKeyOf` checks any key that comes from a request. Each disk can have its own key prefix. `downloadUrl(file, {area, userId}, {fileName, expiresInSeconds})` makes a signed link of at most 5 minutes, bound to the area and user id. `publicPath(file)` only works for publicly readable purposes.
  - `files_controller.ts` with `start/routes/files.ts`:
    - `GET /berkas/unduh` on app. (guard `web`) and admin. (guard `staff`): checks the signature and expiry, then that the area and user match the link; the file is streamed through the app (`private, no-store`, `nosniff`, safe `Content-Disposition`). Browsers never get a bucket URL.
    - `GET /berkas/umum/*` on the public host, and on app. behind auth (every app. route needs a session): Kabar images only.
- Console Pengaturan → Integrasi → Penyimpanan now shows its source (env / console / server folder), like mail does. The copy says personal data never goes there.
- Commands:
  - `node ace storage:check`: writes, reads and deletes a probe on both disks and prints `[ok]`/`[!!]` and `NEXT:`.
  - `node ace storage:copy-local --disk=private|public [--dry-run]`: copies a folder to that disk's own bucket when the driver changes (Fondasi F-006).
- Tests in `tests/functional/storage.spec.ts` (10). They cover:
  - personal purposes stay on `private` in every setup: nothing set, console bucket, production (IDCloudHost + R2), staging (one B2 bucket with two prefixes);
  - the private disk refuses R2, the shared public bucket and missing keys;
  - a personal file is never written to the public bucket;
  - key rules;
  - the console source;
  - download only for the same signed-in user: a guest is sent to `/masuk`, another user gets 403, a changed key, a missing signature or an expired link gets 403, an app. link fails on admin. for a staff user with the same id;
  - only publicly readable purposes are served on `/berkas/umum`;
  - `Content-Disposition` is sanitised.

**Checks**: eslint, both typechecks and prettier are clean; `pnpm test` with the R3-08 env: 555 passed; `node ace build` OK.

**MinIO run (2026-11-28)**

- Docker Hub and mirror.gcr.io no longer have `minio/minio`, quay.io returns 401, and dl.min.io returns 410. MinIO was therefore built from source with Go (module `minio/minio`, commit of 2026-02-12) and run on 127.0.0.1:18800 with two buckets, `sigrak-r308-pribadi` (prefix `sigrak/local/`) and `sigrak-r308-umum`.
- With both disks set to `s3` against it:
  - `storage:check`: `[ok] private disk: S3 bucket sigrak-r308-pribadi (source: env)` and `[ok] public disk: S3 bucket sigrak-r308-umum`.
  - `storage:copy-local --disk=private` copied 1 file; a second run copied 0 and skipped 1.
  - `storage.spec.ts` passed 10/10. Its download tests stream from the MinIO private bucket.
  - The object landed under the prefix (`sigrak/local/exports/...`).
  - With `STORAGE_PRIVATE_S3_ENDPOINT` set to an R2 host: `[!!] private disk: ... cannot be on Cloudflare R2 (D-484)`. The public disk still worked.
- MinIO was stopped by PID afterwards.

**Env list for R3-03 (`stack.env.example`, compose docs)**. Each disk takes `local` or `s3`; an empty driver means the local folder.

| Variable | Production | Staging | Dev/CI |
|---|---|---|---|
| `STORAGE_PRIVATE_DRIVER` | `s3` | `s3` | empty |
| `STORAGE_PRIVATE_PATH` | unused | unused | default `storage/private` (tests: `tmp/test-storage/private`) |
| `STORAGE_PRIVATE_S3_ENDPOINT` | IDCloudHost endpoint (from its panel) | B2 `https://s3.<region>.backblazeb2.com` | — |
| `STORAGE_PRIVATE_S3_REGION` | from the panel | B2 region | — |
| `STORAGE_PRIVATE_S3_BUCKET` | e.g. `sigrak-production-private` | B2 bucket | — |
| `STORAGE_PRIVATE_S3_ACCESS_KEY_ID`, `STORAGE_PRIVATE_S3_SECRET_ACCESS_KEY` | object read/write key for that bucket only | B2 app key | — |
| `STORAGE_PRIVATE_S3_PATH_STYLE` | `true` (default) | `true` | — |
| `STORAGE_PRIVATE_S3_PREFIX` | optional | e.g. `staging/private/` | — |
| `STORAGE_PUBLIC_DRIVER` | `s3` (or empty for the console bucket) | `s3` | empty |
| `STORAGE_PUBLIC_PATH` | unused | unused | default `storage/public` |
| `STORAGE_PUBLIC_S3_ENDPOINT` | `https://<account>.r2.cloudflarestorage.com` | B2 endpoint | — |
| `STORAGE_PUBLIC_S3_REGION` | `auto` | B2 region | — |
| `STORAGE_PUBLIC_S3_BUCKET`, keys, `_PATH_STYLE`, `_PREFIX` | R2 bucket and key | B2 (the same bucket is allowed only with a different, non-nested prefix) | — |

No volume is needed for app files in production any more. Backups have their own buckets and keys (R3-05), never these.

**Proposals and open questions**

1. The names differ from Fondasi `settings.md` (`STORAGE_DRIVER`, `STORAGE_S3_*`) because SIGRAK has two disks: `STORAGE_PRIVATE_*` and `STORAGE_PUBLIC_*`. Propose recording this as an exception in DECISIONS (with D-484).
2. The console Penyimpanan form still has no prefix field and no path-style field (both default to no prefix and path-style). Add them, plus a "Coba koneksi" button that runs the `storage:check` probe, when the console is next touched.
3. CSP `img-src 'self' data:` is why public images are served by the app on the same host and not from an R2 public URL or CDN. If Kabar traffic grows, consider an R2 custom domain plus a CSP entry.
4. The auth middleware redirect to `/masuk` keeps the query string, so a guest who opens a download link carries its signature onto the sign-in URL. It is harmless (the link is bound to its user and expires in ≤5 min), but the redirect could drop the query string.
5. `.adonisjs/server/routes.d.ts` was not regenerated: `downloadUrl` signs by pattern, so it needs no route types.
6. R3-06 `check-app` can call `node ace storage:check`. The R3-05 restore drill should note that app files now live in buckets (IDCloudHost versioning or lock, if offered).
