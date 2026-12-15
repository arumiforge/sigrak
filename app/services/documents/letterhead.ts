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
import type { TemplateProblem } from '#configuration/templates/body'
import { deleteFile, listFiles, putNamedFile, readFileBytes } from '#services/storage/storage'
import { staffTransaction } from '#tenancy/tenant_transaction'

/**
 * A school's letterhead image (RS-76 part b, D-031, D-586): the checks
 * by content (PNG or JPEG by their first bytes, the size read from the
 * image header, never the file name or the browser's type), the store
 * under the storage purpose `letterhead` (private disk, named by the
 * file's sha256 when the school proposes it), the read for the frame
 * and the image route, and the weekly prune of files nothing names.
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

/** The D-031 problems of an uploaded image (path `letterhead`), with its facts. */
export function checkLetterhead(contents: Uint8Array): {
  facts: ImageFacts
  problems: TemplateProblem[]
} {
  const facts = inspectImage(contents)
  return { facts, problems: imageProblems(facts) }
}

/** The extension a letterhead is stored with. */
const extensionOf = (mime: LetterheadMime) => (mime === 'image/png' ? 'png' : 'jpg')

/**
 * Stores a checked letterhead for a school and returns the body's file.
 * The caller checked it first (`checkLetterhead` with no problems).
 */
export async function storeLetterhead(
  schoolId: number,
  contents: Uint8Array,
  facts: ImageFacts
): Promise<LetterheadFile> {
  if (!facts.mime || !facts.width || !facts.height) throw new Error('Unchecked letterhead')
  const sha256 = createHash('sha256').update(contents).digest('hex')
  const stored = await putNamedFile('letterhead', sha256, contents, {
    schoolId,
    extension: extensionOf(facts.mime),
    contentType: facts.mime,
  })
  return {
    path: stored.key,
    sha256,
    mime: facts.mime,
    width: facts.width,
    height: facts.height,
    bytes: contents.byteLength,
  }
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
