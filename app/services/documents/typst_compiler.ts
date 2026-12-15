import { spawn } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import logger from '@adonisjs/core/services/logger'
import env from '#start/env'

/**
 * Typst for SIGRAK's documents (RS-76 part b, D-586). Each compile gets
 * a fresh temporary folder under the system temp directory with
 * `main.typ`, the other sources it imports (`frame.typ`), `data.json`
 * and the binary files it reads (the letterhead), and runs
 *
 *   typst compile --root <folder> --format pdf|png [--ppi 110 --pages 1] main.typ -
 *
 * with an allow-listed environment: `PATH`, `HOME`, `TMPDIR` and the
 * `TYPST_*` variables (the font settings `TYPST_FONT_PATHS`,
 * `TYPST_IGNORE_SYSTEM_FONTS`, `TYPST_IGNORE_EMBEDDED_FONTS` and the
 * package paths); no secret of the app reaches the child. Sources never
 * import a package: one that names `@preview/…` (or any `@namespace/`)
 * is refused before Typst runs, so nothing is ever downloaded.
 *
 * Every text reaches Typst through `data.json` as a string; sources
 * never splice values. A compile is killed after 15 s. One compile runs
 * at a time in a web container (640 MB; the sample page with an
 * 8000 × 2000 RGBA letterhead peaks near 150 MB), two in the other
 * roles; at most eight wait their turn, each for at most 20 s. More, or
 * a longer wait, return the refusal `compile_busy` ("try again"). A
 * compile names its account: one account has at most one compile check
 * and one preview running or waiting (another gets `compile_busy` at
 * once), and the compile checks of proposals and applies go ahead of
 * every waiting preview; previews never take the last places a check
 * may wait in. Callers never compile inside a database transaction. The
 * folder is removed afterwards. Any other failure returns the refusal
 * `compile_failed`; only Typst's first diagnostic is logged (at most
 * 300 characters), never shown.
 */

export const TYPST_TIMEOUT_MS = 15_000
export const TYPST_MAX_CONCURRENT = env.get('APP_ROLE') === 'web' ? 1 : 2
/** Compiles that may wait for a slot; one more is refused at once. */
export const TYPST_MAX_WAITING = 8
/** How long a compile waits for a slot before it fails. */
export const TYPST_WAIT_MS = 20_000
export const PREVIEW_PPI = 110

export type TypstFormat = 'pdf' | 'png'

export interface TypstInput {
  /** The source of `main.typ`. */
  main: string
  /** Other files by name (`frame.typ`, `letterhead.png`); names are plain file names. */
  files?: Readonly<Record<string, string | Uint8Array>>
  /** Written as `data.json`. */
  data: unknown
  format: TypstFormat
  /** PNG only: pixels per inch (default 110). The first page only. */
  ppi?: number
  /** Tests only: a shorter limit. */
  timeoutMs?: number
  /** Tests only: a shorter wait for a slot. */
  waitMs?: number
  /**
   * Who asks (`school_user_<id>`, `staff_<id>`): one compile per account
   * and lane runs or waits. None: the scheduled job and tests.
   */
  account?: string
  /** A preview: waits behind every compile check. Else a compile check. */
  preview?: boolean
}

export type TypstRefusal = 'compile_failed' | 'compile_busy'

export type TypstResult =
  { ok: true; bytes: Buffer; warnings: string[] } | { ok: false; refusal: TypstRefusal }

/** A file name inside the temporary folder: no folders, no dots in front. */
const FILE_NAME = /^[a-z0-9][a-z0-9_-]*\.(typ|png|jpg|json)$/

/** A package import (`#import "@preview/…"`): never downloaded. */
const PACKAGE = /["']@[a-z0-9-]+\//i

type Lane = 'check' | 'preview'

let running = 0
const waiting: Record<Lane, (() => void)[]> = { check: [], preview: [] }
/** Accounts with a compile running or waiting, by lane. */
const compiling: Record<Lane, Set<string>> = { check: new Set(), preview: new Set() }

/** Compiles running and waiting in each lane (health checks and tests). */
export function typstQueue() {
  return { running, checks: waiting.check.length, previews: waiting.preview.length }
}

/**
 * Takes a compile slot: true when it got one (release it afterwards),
 * false when the queue is full or the wait ran out. A check waits while
 * fewer than eight checks wait; a preview while fewer than eight
 * compiles wait in all.
 */
async function slot(waitMs: number, lane: Lane): Promise<boolean> {
  if (running < TYPST_MAX_CONCURRENT) {
    running++
    return true
  }
  const queued =
    lane === 'check' ? waiting.check.length : waiting.check.length + waiting.preview.length
  if (queued >= TYPST_MAX_WAITING) return false
  const queue = waiting[lane]
  return new Promise<boolean>((resolve) => {
    const turn = () => {
      clearTimeout(timer)
      resolve(true)
    }
    const timer = setTimeout(() => {
      const at = queue.indexOf(turn)
      if (at !== -1) queue.splice(at, 1)
      resolve(false)
    }, waitMs)
    queue.push(turn)
  })
}

/** Hands the slot to the next waiting compile (checks first), or frees it. */
function release() {
  const next = waiting.check.shift() ?? waiting.preview.shift()
  if (next) next()
  else running--
}

function busy(reason: string): TypstResult {
  logger.warn({ reason }, 'Typst compile refused: busy')
  return { ok: false, refusal: 'compile_busy' }
}

/** The environment Typst runs with: the allow-list of the file comment. */
function typstEnv(): NodeJS.ProcessEnv {
  const allowed: NodeJS.ProcessEnv = {}
  for (const [name, value] of Object.entries(process.env)) {
    if (value === undefined) continue
    if (['PATH', 'HOME', 'TMPDIR'].includes(name) || name.startsWith('TYPST_')) {
      allowed[name] = value
    }
  }
  return allowed
}

/** The Typst binary: `TYPST_BIN` when set, else `typst` on the path. */
function binary() {
  return env.get('TYPST_BIN') || 'typst'
}

/** The first diagnostic of Typst's output (one line in the short format), cut to 300 characters. */
export function firstDiagnostic(detail: string | undefined) {
  const line = detail
    ?.split('\n')
    .map((part) => part.trim())
    .find((part) => part.length > 0)
  return line?.slice(0, 300)
}

function failed(reason: string, detail?: string): TypstResult {
  logger.warn({ reason, typst: firstDiagnostic(detail) }, 'Typst compile failed')
  return { ok: false, refusal: 'compile_failed' }
}

function run(
  folder: string,
  args: string[],
  timeoutMs: number
): Promise<{ code: number | null; stdout: Buffer; stderr: string; timedOut: boolean }> {
  return new Promise((resolve) => {
    const child = spawn(binary(), args, {
      cwd: folder,
      env: typstEnv(),
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    const out: Buffer[] = []
    let stderr = ''
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      child.kill('SIGKILL')
    }, timeoutMs)
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk))
    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < 20_000) stderr += chunk.toString('utf8')
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      resolve({ code: null, stdout: Buffer.alloc(0), stderr: String(error), timedOut })
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      resolve({ code, stdout: Buffer.concat(out), stderr, timedOut })
    })
  })
}

/** Compiles one document; see the file comment. */
export async function compileTypst(input: TypstInput): Promise<TypstResult> {
  const files = input.files ?? {}
  for (const name of Object.keys(files)) {
    if (!FILE_NAME.test(name) || name === 'main.typ' || name === 'data.json') {
      return failed('bad_file_name', name)
    }
  }
  const sources = [
    input.main,
    ...Object.entries(files).flatMap(([name, value]) =>
      name.endsWith('.typ') && typeof value === 'string' ? [value] : []
    ),
  ]
  if (sources.some((source) => PACKAGE.test(source))) return failed('package_import')

  const lane: Lane = input.preview ? 'preview' : 'check'
  const account = input.account
  if (account !== undefined) {
    if (compiling[lane].has(account)) return busy(`account_${lane}`)
    compiling[lane].add(account)
  }
  try {
    if (!(await slot(input.waitMs ?? TYPST_WAIT_MS, lane))) return busy('queue')
    return await compileInSlot(input, files)
  } finally {
    if (account !== undefined) compiling[lane].delete(account)
  }
}

/** The compile itself, in a slot it releases at the end. */
async function compileInSlot(
  input: TypstInput,
  files: Readonly<Record<string, string | Uint8Array>>
): Promise<TypstResult> {
  let folder: string | null = null
  try {
    folder = await mkdtemp(join(tmpdir(), 'sigrak-typst-'))
    await writeFile(join(folder, 'main.typ'), input.main, 'utf8')
    await writeFile(join(folder, 'data.json'), JSON.stringify(input.data), 'utf8')
    for (const [name, value] of Object.entries(files)) {
      await writeFile(join(folder, name), value)
    }
    const args = [
      'compile',
      '--root',
      folder,
      '--format',
      input.format,
      '--diagnostic-format',
      'short',
      '--jobs',
      '2',
      ...(input.format === 'png'
        ? ['--ppi', String(input.ppi ?? PREVIEW_PPI), '--pages', '1']
        : []),
      'main.typ',
      '-',
    ]
    const result = await run(folder, args, input.timeoutMs ?? TYPST_TIMEOUT_MS)
    if (result.timedOut) return failed('timeout')
    if (result.code !== 0 || result.stdout.length === 0) return failed('error', result.stderr)
    const warnings = result.stderr
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => /warning:/i.test(line))
    return { ok: true, bytes: result.stdout, warnings }
  } catch (error) {
    return failed('io', String(error))
  } finally {
    if (folder) await rm(folder, { recursive: true, force: true }).catch(() => {})
    release()
  }
}

/** The PNG bytes as a data URL, as the previews send it. */
export function pngDataUrl(bytes: Uint8Array) {
  return `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`
}
