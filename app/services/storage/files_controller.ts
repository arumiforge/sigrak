import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import { isStoragePurpose, storagePurposes, type StoragePurpose } from './purposes.js'
import {
  DOWNLOAD_SIGNATURE_PURPOSE,
  fileExists,
  fileMetaData,
  isKeyOf,
  readFileStream,
  type DownloadArea,
  type StoredFile,
} from './storage.js'

/**
 * Serves stored files (R3-08, D-484), always through the app, never a
 * bucket URL:
 *
 * - `download` (app. and admin., behind the area's auth middleware): a
 *   link from `downloadUrl`. The signature must be valid and unexpired,
 *   and the signed-in user must be the one the link was made for, so a
 *   copied link is useless to anyone else and dies within
 *   `security.download_link_seconds` (five minutes by default).
 * - `publicFile` (sigrak.com, and app. when signed in): files of publicly readable
 *   purposes only (Kabar images), never a personal-data purpose.
 */

const guards = { app: 'web', admin: 'staff' } as const satisfies Record<DownloadArea, string>

function denied(): never {
  throw new Exception('Download link is invalid or expired', {
    status: 403,
    code: 'E_STORAGE_LINK',
  })
}

function missing(): never {
  throw new Exception('File not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
}

/** `attachment` with an ASCII fallback and the UTF-8 name (RFC 6266). */
export function contentDisposition(fileName: string) {
  const clean = fileName.replace(/[\r\n"\\/]/g, '').slice(0, 200) || 'berkas'
  const ascii = clean.replace(/[^\x20-\x7e]/g, '_')
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(clean)}`
}

async function stream(ctx: HttpContext, file: StoredFile, cacheControl: string) {
  if (!(await fileExists(file))) missing()
  const metadata = await fileMetaData(file)
  ctx.response.header('Cache-Control', cacheControl)
  ctx.response.header('X-Content-Type-Options', 'nosniff')
  ctx.response.header('Content-Length', String(metadata.contentLength))
  ctx.response.type(metadata.contentType ?? 'application/octet-stream')
  return ctx.response.stream(await readFileStream(file))
}

async function download(ctx: HttpContext, area: DownloadArea) {
  if (!ctx.request.hasValidSignature(DOWNLOAD_SIGNATURE_PURPOSE)) denied()
  const user = ctx.auth.use(guards[area]).user
  const { p: purpose, f: key, a: linkArea, u: owner, n: name } = ctx.request.qs()
  if (linkArea !== area || !user || String(user.id) !== owner) denied()
  if (!isStoragePurpose(purpose) || !isKeyOf(purpose, key)) denied()

  ctx.response.header(
    'Content-Disposition',
    contentDisposition(typeof name === 'string' && name ? name : key.split('/').pop()!)
  )
  return stream(ctx, { purpose, key }, 'private, no-store')
}

export default class FilesController {
  async app(ctx: HttpContext) {
    return download(ctx, 'app')
  }

  async admin(ctx: HttpContext) {
    return download(ctx, 'admin')
  }

  async publicFile(ctx: HttpContext) {
    const key = (ctx.params['*'] as string[] | undefined)?.join('/') ?? ''
    const purpose = (Object.keys(storagePurposes) as StoragePurpose[]).find(
      (name) => storagePurposes[name].publicRead && isKeyOf(name, key)
    )
    if (!purpose) missing()
    return stream(ctx, { purpose, key }, 'public, max-age=86400')
  }
}
