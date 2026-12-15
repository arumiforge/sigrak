import { createHash } from 'node:crypto'
import logger from '@adonisjs/core/services/logger'
import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import {
  imageProblems,
  LETTERHEAD_KEY,
  LETTERHEAD_RULES,
  type LetterheadFile,
  type LetterheadMime,
} from '#configuration/templates/documents'
import { templateProblem, type TemplateProblem } from '#configuration/templates/body'
import { deleteFile, listFiles, putNamedFile, readFileBytes } from '#services/storage/storage'
import { staffTransaction, tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * A school's letterhead image (RS-76 part b, D-031, D-586): the checks
 * by content (PNG or JPEG by their first bytes, the size read from the
 * image header, never the file name or the browser's type), the store
 * under the storage purpose `letterhead` (private disk, named by the
 * file's sha256 when the school proposes it), the read for the frame
 * and the image route, and the weekly prune of files nothing names.
 *
 * A stored letterhead carries no metadata (camera, place, editor,
 * comments): the image is stripped to the chunks or segments it needs
 * to draw before it is hashed and stored.
 */

export interface ImageFacts {
  mime: LetterheadMime | null
  width: number | null
  height: number | null
  bytes: number
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** PNG: the IHDR chunk right after the signature holds width and height. */
function pngSize(bytes: Buffer) {
  if (bytes.length < 24 || bytes.toString('latin1', 12, 16) !== 'IHDR') return null
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

/** JPEG: the first start-of-frame marker (SOF0–SOF15 but DHT, JPG and DAC) holds the size. */
function jpegSize(bytes: Buffer) {
  let at = 2
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) return null
    const marker = bytes[at + 1]
    if (marker === 0xff) {
      at += 1
      continue
    }
    // Markers without a length: TEM, RST0–RST7, SOI, EOI.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      at += 2
      continue
    }
    const length = bytes.readUInt16BE(at + 2)
    if (length < 2) return null
    const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (frame) {
      if (at + 9 > bytes.length) return null
      return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) }
    }
    // Start of scan: no frame header came first.
    if (marker === 0xda) return null
    at += 2 + length
  }
  return null
}

/** The type and size of an image by its content; null fields when it is not one SIGRAK takes. */
export function inspectImage(contents: Uint8Array): ImageFacts {
  const bytes = Buffer.from(contents.buffer, contents.byteOffset, contents.byteLength)
  const facts: ImageFacts = { mime: null, width: null, height: null, bytes: bytes.length }
  if (bytes.length >= PNG.length && PNG.every((byte, index) => bytes[index] === byte)) {
    const size = pngSize(bytes)
    return { ...facts, mime: 'image/png', width: size?.width ?? null, height: size?.height ?? null }
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    const size = jpegSize(bytes)
    return {
      ...facts,
      mime: 'image/jpeg',
      width: size?.width ?? null,
      height: size?.height ?? null,
    }
  }
  return facts
}

/** PNG chunks a letterhead keeps: the image and its colour, nothing else (no tEXt, eXIf, tIME). */
const PNG_KEEP = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'gAMA', 'cHRM', 'sRGB', 'iCCP'])

/** The PNG with only the kept chunks, up to IEND; null when its chunks do not add up. */
function stripPng(bytes: Buffer): Buffer | null {
  const out: Buffer[] = [bytes.subarray(0, PNG.length)]
  let at = PNG.length
  while (at + 12 <= bytes.length) {
    const end = at + 12 + bytes.readUInt32BE(at)
    if (end > bytes.length) return null
    const type = bytes.toString('latin1', at + 4, at + 8)
    if (PNG_KEEP.has(type)) out.push(bytes.subarray(at, end))
    at = end
    if (type === 'IEND') return Buffer.concat(out)
  }
  return null
}

/** JPEG segments a letterhead drops: APP1–APP13 (EXIF, XMP, ICC, IPTC …), APP15 and COM. */
const jpegDrops = (marker: number) =>
  (marker >= 0xe1 && marker <= 0xed) || marker === 0xef || marker === 0xfe

/**
 * The JPEG without its metadata segments (APP0 and APP14 stay), up to
 * EOI (anything after it, such as a second picture, goes); null when
 * its segments do not add up.
 */
function stripJpeg(bytes: Buffer): Buffer | null {
  const out: Buffer[] = [bytes.subarray(0, 2)]
  let at = 2
  let scan = false
  while (at < bytes.length) {
    if (scan) {
      // Entropy-coded data runs to the next marker: 0xFF not followed by 0x00 or RST0–RST7.
      let end = at
      while (end + 1 < bytes.length) {
        const next = bytes[end + 1]
        if (bytes[end] === 0xff && next !== 0x00 && !(next >= 0xd0 && next <= 0xd7)) break
        end += 1
      }
      if (end + 1 >= bytes.length) return null
      out.push(bytes.subarray(at, end))
      at = end
      scan = false
      continue
    }
    if (bytes[at] !== 0xff || at + 1 >= bytes.length) return null
    const marker = bytes[at + 1]
    if (marker === 0xff) {
      at += 1
      continue
    }
    if (marker === 0xd9) {
      out.push(bytes.subarray(at, at + 2))
      return Buffer.concat(out)
    }
    // Markers without a length: TEM and RST0–RST7.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      out.push(bytes.subarray(at, at + 2))
      at += 2
      continue
    }
    if (at + 4 > bytes.length) return null
    const end = at + 2 + bytes.readUInt16BE(at + 2)
    if (end < at + 4 || end > bytes.length) return null
    if (!jpegDrops(marker)) out.push(bytes.subarray(at, end))
    at = end
    // Start of scan: its data follows the header.
    if (marker === 0xda) scan = true
  }
  return null
}

/** The image without its metadata (see the file comment); null when it cannot be walked. */
export function stripImageMetadata(contents: Uint8Array, mime: LetterheadMime): Buffer | null {
  const bytes = Buffer.from(contents.buffer, contents.byteOffset, contents.byteLength)
  return mime === 'image/png' ? stripPng(bytes) : stripJpeg(bytes)
}

/** The orientation tag (0x0112) of the first IFD of EXIF data (a TIFF block); null without one. */
function tiffOrientation(tiff: Buffer): number | null {
  if (tiff.length < 8) return null
  const order = tiff.toString('latin1', 0, 2)
  if (order !== 'II' && order !== 'MM') return null
  const little = order === 'II'
  const u16 = (at: number) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at))
  const u32 = (at: number) => (little ? tiff.readUInt32LE(at) : tiff.readUInt32BE(at))
  if (u16(2) !== 42) return null
  const ifd = u32(4)
  if (ifd + 2 > tiff.length) return null
  const count = u16(ifd)
  for (let index = 0; index < count; index++) {
    const entry = ifd + 2 + index * 12
    if (entry + 12 > tiff.length) return null
    // A SHORT value sits in the first two bytes of the value field.
    if (u16(entry) === 0x0112) return u16(entry + 8)
  }
  return null
}

const EXIF_HEADER = 'Exif\0\0'

/** EXIF data as a TIFF block, with or without the `Exif\0\0` header. */
const tiffOf = (data: Buffer) =>
  data.toString('latin1', 0, 6) === EXIF_HEADER ? data.subarray(6) : data

/**
 * The EXIF orientation an image asks viewers to apply (1 = upright);
 * null without one. Typst applies it, the stored file (stripped) does
 * not, so a letterhead with another orientation is refused.
 */
export function imageOrientation(contents: Uint8Array, mime: LetterheadMime): number | null {
  const bytes = Buffer.from(contents.buffer, contents.byteOffset, contents.byteLength)
  if (mime === 'image/png') {
    let at = PNG.length
    while (at + 12 <= bytes.length) {
      const end = at + 12 + bytes.readUInt32BE(at)
      if (end > bytes.length) return null
      const type = bytes.toString('latin1', at + 4, at + 8)
      if (type === 'eXIf') return tiffOrientation(tiffOf(bytes.subarray(at + 8, end - 4)))
      if (type === 'IEND') return null
      at = end
    }
    return null
  }
  // JPEG: the APP1 Exif segment comes before the first scan.
  let at = 2
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) return null
    const marker = bytes[at + 1]
    if (marker === 0xff) {
      at += 1
      continue
    }
    if (marker === 0xda || marker === 0xd9) return null
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      at += 2
      continue
    }
    const end = at + 2 + bytes.readUInt16BE(at + 2)
    if (end < at + 4 || end > bytes.length) return null
    const payload = bytes.subarray(at + 4, end)
    if (marker === 0xe1 && payload.toString('latin1', 0, 6) === EXIF_HEADER) {
      return tiffOrientation(payload.subarray(6))
    }
    at = end
  }
  return null
}

/** The D-031 problems of an uploaded image (path `letterhead`), with its facts. */
export function checkLetterhead(contents: Uint8Array): {
  facts: ImageFacts
  problems: TemplateProblem[]
} {
  const facts = inspectImage(contents)
  const problems = imageProblems(facts)
  if (problems.length > 0) return { facts, problems }
  const orientation = imageOrientation(contents, facts.mime!)
  if (orientation !== null && orientation !== 1) {
    problems.push(templateProblem('letterhead', 'image_rotated'))
  } else if (!stripImageMetadata(contents, facts.mime!)) {
    // An image whose chunks or segments do not add up is not one SIGRAK can store clean.
    problems.push(templateProblem('letterhead', 'image_unreadable'))
  }
  return { facts, problems }
}

/** An upload over the size limit, refused before it is read (only its size is known). */
export function oversizedLetterhead(bytes: number): TemplateProblem[] {
  return imageProblems({ mime: 'image/png', width: null, height: null, bytes }).filter(
    (problem) => problem.rule === 'image_too_big'
  )
}

/** The extension a letterhead is stored with. */
const extensionOf = (mime: LetterheadMime) => (mime === 'image/png' ? 'png' : 'jpg')

/**
 * Stores a checked letterhead for a school, stripped of its metadata,
 * and returns the body's file (hash and size of the stored bytes) and
 * whether this store created the key (false: the same image was there
 * already, so another draft, request or version may name it). The
 * caller checked it first (`checkLetterhead` with no problems).
 */
export async function storeLetterheadUpload(
  schoolId: number,
  original: Uint8Array,
  facts: ImageFacts
): Promise<{ file: LetterheadFile; created: boolean }> {
  if (!facts.mime || !facts.width || !facts.height) throw new Error('Unchecked letterhead')
  const contents = stripImageMetadata(original, facts.mime)
  if (!contents) throw new Error('Unchecked letterhead')
  const sha256 = createHash('sha256').update(contents).digest('hex')
  const stored = await putNamedFile('letterhead', sha256, contents, {
    schoolId,
    extension: extensionOf(facts.mime),
    contentType: facts.mime,
  })
  return {
    file: {
      path: stored.key,
      sha256,
      mime: facts.mime,
      width: facts.width,
      height: facts.height,
      bytes: contents.byteLength,
    },
    created: !stored.existed,
  }
}

/** Stores a checked letterhead (see `storeLetterheadUpload`) and returns the body's file. */
export async function storeLetterhead(
  schoolId: number,
  original: Uint8Array,
  facts: ImageFacts
): Promise<LetterheadFile> {
  const stored = await storeLetterheadUpload(schoolId, original, facts)
  return stored.file
}

/** The bytes of a stored letterhead; null when the file is gone. */
export async function readLetterhead(file: Pick<LetterheadFile, 'path'>) {
  try {
    return Buffer.from(await readFileBytes({ purpose: 'letterhead', key: file.path }))
  } catch (error) {
    logger.warn({ err: error, path: file.path }, 'Letterhead file could not be read')
    return null
  }
}

/** How long an unused letterhead file stays (an upload not proposed, a request closed). */
export const LETTERHEAD_KEEP_DAYS = 30

/** The storage keys some version or open request names. */
async function namedPaths(client: QueryClientContract) {
  const versions = (await client
    .from('template_versions')
    .where({ template_kind: 'document', template_key: LETTERHEAD_KEY })
    .select(client.raw(`body #>> '{file,path}' as path`))) as { path: string | null }[]
  const items = (await client
    .from('setting_change_items')
    .where({ subject_kind: 'template', subject_key: LETTERHEAD_KEY, is_open: true })
    .select(client.raw(`new_value #>> '{file,path}' as path`))) as { path: string | null }[]
  return new Set(
    [...versions, ...items].map((row) => row.path).filter((path): path is string => !!path)
  )
}

/**
 * Removes a school's letterhead file that a member's draft named and no
 * longer does (a new upload, a reset), unless a version or an open
 * request of the school names it. Returns whether it went.
 */
export async function dropUnusedLetterhead(
  member: { schoolId: number; userId: number },
  path: string
) {
  if (!path.startsWith(`letterheads/s${member.schoolId}/`)) return false
  const named = await tenantTransaction(
    async (client) => {
      const version = await client
        .from('template_versions')
        .where({
          template_kind: 'document',
          template_key: LETTERHEAD_KEY,
          school_id: member.schoolId,
        })
        .whereRaw(`body #>> '{file,path}' = ?`, [path])
        .select('id')
        .first()
      if (version) return true
      const item = await client
        .from('setting_change_items')
        .where({
          subject_kind: 'template',
          subject_key: LETTERHEAD_KEY,
          level: 'school',
          school_id: member.schoolId,
          is_open: true,
        })
        .whereRaw(`new_value #>> '{file,path}' = ?`, [path])
        .select('id')
        .first()
      return !!item
    },
    { schoolId: member.schoolId, userId: member.userId }
  )
  if (named) return false
  await deleteFile({ purpose: 'letterhead', key: path })
  return true
}

/**
 * The weekly prune (D-586): removes letterhead files no version and no
 * open request names, written more than 30 days ago. Returns how many
 * went.
 */
export async function pruneLetterheads(now = new Date()) {
  const cutoff = now.getTime() - LETTERHEAD_KEEP_DAYS * 24 * 3600 * 1000
  const files = await listFiles('letterhead')
  const old = files.filter((file) => file.lastModified.getTime() < cutoff)
  if (old.length === 0) return 0
  const named = await staffTransaction((client) => namedPaths(client))
  let removed = 0
  for (const file of old) {
    if (named.has(file.key)) continue
    await deleteFile({ purpose: 'letterhead', key: file.key })
    removed += 1
  }
  return removed
}

export { LETTERHEAD_RULES }
