/**
 * Pure parts of "Kop dan tanda tangan" in Pengaturan sekolah (RS-76
 * part b, D-586, admin-panel.md §16): the shapes the controller sends,
 * the signers as the server stores them, the local checks of a signer
 * and of a letterhead image before upload, the URLs and the bodies of a
 * proposal, and the change of a school template item on Ringkasan,
 * Persetujuan and Aktivitas. No React here, so the unit tests load it as
 * it is.
 */

export const SCHOOL_PRINT_PATH = '/pengaturan-sekolah/kop-dan-tanda-tangan'
export const SCHOOL_PRINT_PREVIEW_PATH = '/pengaturan-sekolah/kop-dan-tanda-tangan/pratinjau'
export const LETTERHEAD_PATH = '/pengaturan-sekolah/kop'
export const SIGNERS_PATH = '/pengaturan-sekolah/penanda-tangan'
export const SCHOOL_SETTINGS_PATH = '/pengaturan-sekolah'

/** The template keys of a school (D-586). */
export const LETTERHEAD_KEY = 'school_letterhead'
export const SIGNERS_KEY = 'school_signers'

/** The principal and at most two more (D-586). */
export const SIGNERS_MAX = 3

/** A title and a name stay on one short line; the server checks the copy rules too. */
export const SIGNER_TEXT_MAX = 150

/** The shortest name the account forms take. */
export const SIGNER_NAME_MIN = 2

export type SignerRole = 'principal' | 'other'

export type Signer = { role: SignerRole; title: string; name: string; nip: string | null }

/** `rules` of `GET /pengaturan-sekolah/kop-dan-tanda-tangan` (D-031). */
export type LetterheadRules = {
  minWidth: number
  maxWidth: number
  minRatio: number
  maxRatio: number
  maxBytes: number
  types: string[]
}

export type LetterheadView = {
  imageUrl: string
  width: number
  height: number
  version: number | null
  updatedAt: string | null
}

export type PrintSettingsView = { paper: string; font: string }

/** What the browser learns about a chosen file before it is sent. */
export type ImageFacts = {
  /** By the file's first bytes, not its name or the browser's guess. */
  type: string | null
  bytes: number
  width: number | null
  height: number | null
}

export type LetterheadProblem =
  | { rule: 'type' }
  | { rule: 'too_big' }
  | { rule: 'unreadable' }
  | { rule: 'too_narrow'; width: number }
  | { rule: 'too_wide'; width: number }
  | { rule: 'ratio'; ratio: number }

export type SignerProblem =
  | { path: string; rule: 'empty' }
  | { path: string; rule: 'multiline' }
  | { path: string; rule: 'too_long' }
  | { path: string; rule: 'too_short' }
  | { path: string; rule: 'nip' }

/** The image type by its signature: PNG `89 50 4E 47 0D 0A 1A 0A`, JPEG `FF D8 FF`. */
export function imageTypeOf(head: Uint8Array): 'image/png' | 'image/jpeg' | null {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (head.length >= png.length && png.every((byte, at) => head[at] === byte)) return 'image/png'
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return 'image/jpeg'
  }
  return null
}

/**
 * The stored size in pixels, read from the file's own header: PNG `IHDR`,
 * JPEG the first `SOFn` frame. EXIF orientation is not applied, so the
 * numbers match what the server checks and stores (D-586). Null when the
 * header cannot be read.
 */
export function storedSizeOf(bytes: Uint8Array): { width: number; height: number } | null {
  const type = imageTypeOf(bytes)
  const u16 = (at: number) => (bytes[at] << 8) | bytes[at + 1]
  const u32 = (at: number) => ((u16(at) << 16) >>> 0) + u16(at + 2)
  if (type === 'image/png') {
    // Signature (8), chunk length (4), "IHDR" (4), width (4), height (4).
    const ihdr =
      bytes[12] === 0x49 && bytes[13] === 0x48 && bytes[14] === 0x44 && bytes[15] === 0x52
    if (bytes.length < 24 || !ihdr) return null
    const width = u32(16)
    const height = u32(20)
    return width > 0 && height > 0 ? { width, height } : null
  }
  if (type !== 'image/jpeg') return null
  let at = 2
  while (at + 3 < bytes.length) {
    if (bytes[at] !== 0xff) return null
    while (bytes[at] === 0xff && at < bytes.length) at++
    const marker = bytes[at]
    at++
    // Markers without a length: TEM and RST0–RST7.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue
    // End of image or start of scan before any frame header.
    if (marker === 0xd9 || marker === 0xda) return null
    if (at + 1 >= bytes.length) return null
    const length = u16(at)
    const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (frame) {
      // Length (2), precision (1), height (2), width (2).
      if (at + 6 >= bytes.length) return null
      const height = u16(at + 3)
      const width = u16(at + 5)
      return width > 0 && height > 0 ? { width, height } : null
    }
    if (length < 2) return null
    at += length
  }
  return null
}

/** Width divided by height, or null without both. */
export function ratioOf(width: number | null, height: number | null) {
  if (!width || !height) return null
  return width / height
}

/**
 * The D-031 rules the browser can check (D-586): PNG or JPG by content,
 * at most `maxBytes`, from `minWidth` to `maxWidth` px wide, a ratio from
 * `minRatio`:1 to `maxRatio`:1. The server checks all of them again.
 */
export function letterheadProblemsOf(facts: ImageFacts, rules: LetterheadRules) {
  const problems: LetterheadProblem[] = []
  if (!facts.type || !rules.types.includes(facts.type)) problems.push({ rule: 'type' })
  if (facts.bytes > rules.maxBytes) problems.push({ rule: 'too_big' })
  if (!facts.type) return problems
  if (facts.width === null || facts.height === null) {
    problems.push({ rule: 'unreadable' })
    return problems
  }
  if (facts.width < rules.minWidth) problems.push({ rule: 'too_narrow', width: facts.width })
  if (facts.width > rules.maxWidth) problems.push({ rule: 'too_wide', width: facts.width })
  const ratio = ratioOf(facts.width, facts.height)
  if (ratio !== null && (ratio < rules.minRatio || ratio > rules.maxRatio)) {
    problems.push({ rule: 'ratio', ratio })
  }
  return problems
}

/** "5,2 : 1" style, one decimal, Indonesian comma. */
export function ratioText(ratio: number) {
  const rounded = Math.round(ratio * 10) / 10
  return `${String(rounded).replace('.', ',')}:1`
}

/** Megabytes with one decimal and an Indonesian comma ("1,4 MB"), kilobytes under one. */
export function sizeText(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  const mb = Math.round((bytes / (1024 * 1024)) * 10) / 10
  return `${String(mb).replace('.', ',')} MB`
}

/** The signers to start editing from: the school's, else the principal's row with the school's term. */
export function initialSignersOf(signers: readonly Signer[], headTitle: string): Signer[] {
  if (signers.length === 0) return [{ role: 'principal', title: headTitle, name: '', nip: null }]
  return signers.map((signer) => ({ ...signer }))
}

/** NIP as typed, without spaces; null when empty. */
export function normaliseNip(value: string | null) {
  const digits = (value ?? '').replace(/\s+/g, '')
  return digits === '' ? null : digits
}

const oneLine = (value: string) => value.replace(/\r\n?/g, '\n').trim()

/** The signers as the server stores them: trimmed, NIP without spaces, the first the principal. */
export function normaliseSigners(signers: readonly Signer[]): Signer[] {
  return signers.map((signer, index) => ({
    role: index === 0 ? 'principal' : 'other',
    title: oneLine(signer.title),
    name: oneLine(signer.name),
    nip: normaliseNip(signer.nip),
  }))
}

/**
 * The checks before the server's (D-586): every title and name filled
 * in on one line and at most 150 characters, a name of at least two
 * characters, a NIP of exactly 18 digits or empty. The server adds the
 * copy checks of the title and the name rules.
 */
export function signerProblemsOf(signers: readonly Signer[]) {
  const problems: SignerProblem[] = []
  normaliseSigners(signers).forEach((signer, index) => {
    for (const part of ['title', 'name'] as const) {
      const path = `signers.${index}.${part}`
      const value = signer[part]
      if (value === '') {
        problems.push({ path, rule: 'empty' })
        continue
      }
      if (value.includes('\n')) problems.push({ path, rule: 'multiline' })
      if (value.length > SIGNER_TEXT_MAX) problems.push({ path, rule: 'too_long' })
      if (part === 'name' && value.length < SIGNER_NAME_MIN) {
        problems.push({ path, rule: 'too_short' })
      }
    }
    if (signer.nip !== null && !/^\d{18}$/.test(signer.nip)) {
      problems.push({ path: `signers.${index}.nip`, rule: 'nip' })
    }
  })
  return problems
}

export function sameSigners(a: readonly Signer[], b: readonly Signer[]) {
  return JSON.stringify(normaliseSigners(a)) === JSON.stringify(normaliseSigners(b))
}

/** One more signer at the end (never past three). */
export function withSignerAdded(signers: readonly Signer[]): Signer[] {
  if (signers.length >= SIGNERS_MAX) return [...signers]
  return [...signers, { role: 'other', title: '', name: '', nip: null }]
}

/** Removes a signer; the principal (the first) stays. */
export function withSignerRemoved(signers: readonly Signer[], index: number): Signer[] {
  if (index <= 0) return [...signers]
  return signers.filter((_, at) => at !== index)
}

export function withSignerChanged(
  signers: readonly Signer[],
  index: number,
  part: 'title' | 'name' | 'nip',
  value: string
): Signer[] {
  return signers.map((signer, at) =>
    at === index ? { ...signer, [part]: part === 'nip' ? value || null : value } : signer
  )
}

/** The form of `POST /pengaturan-sekolah/penanda-tangan`: the signers as JSON, or the reset. */
export function signersProposalOf(signers: readonly Signer[] | null) {
  return signers === null ? { reset: 1 } : { signers: JSON.stringify(normaliseSigners(signers)) }
}

/**
 * Field errors of a refused proposal (`signers.0.name`, `letterhead`,
 * `signers`, `reset`): by path for the rows, the rest in one list.
 */
export function splitErrors(errors: Record<string, string>) {
  const byPath: Record<string, string> = {}
  const general: string[] = []
  for (const [name, message] of Object.entries(errors)) {
    if (/^signers\.\d+\.(title|name|nip)$/.test(name)) byPath[name] = message
    else general.push(message)
  }
  return { byPath, general }
}

/* ----------------------------------------------------------------------
 * School template items on Ringkasan, Persetujuan and Aktivitas
 * -------------------------------------------------------------------- */

export function isSchoolTemplateKey(key: string) {
  return key === LETTERHEAD_KEY || key === SIGNERS_KEY
}

/**
 * The signers of a signers item side or version, `{ signers: [...] }`
 * (principal first); null for none (no signers set).
 */
export function signersOf(value: unknown): Signer[] | null {
  if (!value || typeof value !== 'object') return null
  const list = (value as { signers?: unknown }).signers
  if (!Array.isArray(list)) return null
  return list
    .filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object')
    .map((row) => ({
      role: row.role === 'principal' ? 'principal' : 'other',
      title: typeof row.title === 'string' ? row.title : '',
      name: typeof row.name === 'string' ? row.name : '',
      nip: typeof row.nip === 'string' && row.nip !== '' ? row.nip : null,
    }))
}

/** A letterhead item side or version as the school pages get it; null for none. */
export type LetterheadSide = { imageUrl: string; width: number; height: number }

/** The letterhead side `{ imageUrl, width, height }`; null for none (no letterhead). */
export function letterheadSideOf(value: unknown): LetterheadSide | null {
  if (!value || typeof value !== 'object') return null
  const { imageUrl, width, height } = value as Record<string, unknown>
  if (typeof imageUrl !== 'string' || !imageUrl.startsWith('/')) return null
  return {
    imageUrl,
    width: typeof width === 'number' ? width : 0,
    height: typeof height === 'number' ? height : 0,
  }
}

export type SignerChange = {
  index: number
  old: Signer | null
  next: Signer | null
}

/** The signer rows that differ, by position: changed, added (old null) or removed (next null). */
export function signersDiff(old: unknown, next: unknown): SignerChange[] {
  const before = signersOf(old) ?? []
  const after = signersOf(next) ?? []
  const changes: SignerChange[] = []
  for (let index = 0; index < Math.max(before.length, after.length); index++) {
    const a = before[index] ?? null
    const b = after[index] ?? null
    if (JSON.stringify(a) !== JSON.stringify(b)) changes.push({ index, old: a, next: b })
  }
  return changes
}
