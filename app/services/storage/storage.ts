import type { Readable } from 'node:stream'
import { v7 as uuidv7 } from 'uuid'
import drive from '@adonisjs/drive/services/main'
import { Disk } from '@adonisjs/drive'
import { S3Driver } from '@adonisjs/drive/drivers/s3'
import { signedUrlFor } from '@adonisjs/core/services/url_builder'
import { areaUrl } from '#config/hosts'
import { settings } from '#configuration/settings'
import { diskOf, storagePurposes, type DiskName, type StoragePurpose } from './purposes.js'
import {
  guardPrivate,
  privateLocation,
  publicLocation,
  type S3Location,
  type StorageSource,
} from './settings.js'

/**
 * One storage service for app files (D-484, Fondasi F-006). Callers name
 * a purpose (purposes.ts), never a disk or bucket:
 *
 * - personal-data purposes always land on the `private` disk: the
 *   bucket in Indonesia (IDCloudHost) in production, never R2 and never
 *   the public bucket (guardPrivate), the local folder in development;
 * - other purposes land on the `public` disk: R2 when it is set (env or
 *   console), else the local folder.
 *
 * Keys are random (UUIDv7), never a name, NIK or NISN. Private files
 * reach a browser only through `downloadUrl`: a signed link valid for at
 * most `security.download_link_seconds` (five minutes, Fondasi F-006),
 * bound to the signed-in user who asked for it.
 */

export type StoredFile = { purpose: StoragePurpose; key: string }

export type ResolvedDisk = {
  name: DiskName
  kind: 'local' | 's3'
  source: StorageSource
  disk: Disk
  /** The bucket, or null for a local folder. */
  bucket: string | null
  /** Prefix added to keys on this disk ('' locally). */
  prefix: string
}

export type PutOptions = {
  /** File extension without the dot, e.g. `pdf`. */
  extension?: string
  contentType?: string
  /** Groups a school's files, so they can be listed or removed together. */
  schoolId?: number
}

export const DOWNLOAD_SIGNATURE_PURPOSE = 'storage-download'

/** The download route's path on app. and admin. (start/routes/files.ts). */
export const DOWNLOAD_PATH = '/berkas/unduh'

/* ----------------------------------------------------------------------
 * Disks
 * -------------------------------------------------------------------- */

const s3Disks = new Map<DiskName, { stamp: string; disk: Disk }>()

function s3DiskFor(name: DiskName, s3: S3Location, stamp: string) {
  const cached = s3Disks.get(name)
  if (cached?.stamp === stamp) return cached.disk
  const disk = new Disk(
    new S3Driver({
      endpoint: s3.endpoint || undefined,
      region: s3.region || 'auto',
      bucket: s3.bucket,
      forcePathStyle: s3.pathStyle,
      credentials: { accessKeyId: s3.accessKeyId, secretAccessKey: s3.secretAccessKey },
      // Checksums only where S3 requires them. The SDK default (CRC32 in a chunked
      // upload) is refused by IDCloudHost's Ceph with MissingContentLength (D-513).
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      // R2 and B2 have no object ACLs; buckets stay private (Fondasi F-006).
      supportsACL: false,
      visibility: 'private',
    })
  )
  s3Disks.set(name, { stamp, disk })
  return disk
}

/** Forgets the cached bucket clients (tests; a changed setting makes a new one anyway). */
export function resetStorageDisks() {
  s3Disks.clear()
}

/** The disk a purpose writes to, and where that disk lives. */
export async function diskFor(purpose: StoragePurpose): Promise<ResolvedDisk> {
  return diskNamed(diskOf(purpose))
}

/**
 * The public disk itself, for fixed, versioned files without personal
 * data that live outside the purpose keys: the map tile archives under
 * `maps/` (RS-14, app/maps/tile_archives.ts). Read only; nothing with
 * personal data may ever be read or written through this.
 */
export async function publicDisk(): Promise<ResolvedDisk> {
  return diskNamed('public')
}

async function diskNamed(name: DiskName): Promise<ResolvedDisk> {
  const publicAt = await publicLocation()
  const location = name === 'private' ? privateLocation() : publicAt
  if (name === 'private') guardPrivate(location, publicAt)

  if (location.kind === 'local') {
    return {
      name,
      kind: 'local',
      source: location.source,
      disk: drive.use(name),
      bucket: null,
      prefix: '',
    }
  }
  return {
    name,
    kind: 's3',
    source: location.source,
    disk: s3DiskFor(name, location.s3, location.stamp),
    bucket: location.s3.bucket,
    prefix: location.s3.prefix,
  }
}

/* ----------------------------------------------------------------------
 * Keys
 * -------------------------------------------------------------------- */

const EXTENSION = /^[a-z0-9]{1,10}$/
const KEY =
  /^([a-z]+)\/(?:s(\d{1,10})\/)?\d{4}\/\d{2}\/(?:[0-9a-f-]{36}|[0-9a-f]{64})(?:\.[a-z0-9]{1,10})?$/
/** A content name (`putNamedFile`): the file's sha256 in hex. */
const CONTENT_NAME = /^[0-9a-f]{64}$/

function newKey(purpose: StoragePurpose, options: PutOptions, name?: string) {
  const extension = options.extension?.toLowerCase().replace(/^\./, '')
  if (extension !== undefined && !EXTENSION.test(extension)) {
    throw new Error(`Invalid file extension "${options.extension}"`)
  }
  const now = new Date()
  const parts = [
    storagePurposes[purpose].folder,
    options.schoolId === undefined ? null : `s${options.schoolId}`,
    String(now.getUTCFullYear()),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    `${name ?? uuidv7()}${extension ? `.${extension}` : ''}`,
  ]
  return parts.filter(Boolean).join('/')
}

/**
 * Whether `key` is a key this service made for `purpose`: the shape of
 * newKey and the purpose's folder. Keys from a request are checked with
 * this before any disk is touched.
 */
export function isKeyOf(purpose: StoragePurpose, key: unknown): key is string {
  if (typeof key !== 'string') return false
  const match = KEY.exec(key)
  return match !== null && match[1] === storagePurposes[purpose].folder
}

function assertKey(file: StoredFile) {
  if (!isKeyOf(file.purpose, file.key)) {
    throw new Error(`Key "${file.key}" does not belong to purpose "${file.purpose}"`)
  }
}

/* ----------------------------------------------------------------------
 * Files
 * -------------------------------------------------------------------- */

/** Stores new contents under a fresh random key; returns the reference to keep. */
export async function putFile(
  purpose: StoragePurpose,
  contents: string | Uint8Array | Readable,
  options: PutOptions = {}
): Promise<StoredFile> {
  const key = newKey(purpose, options)
  const target = await diskFor(purpose)
  const write = options.contentType ? { contentType: options.contentType } : {}
  if (typeof contents === 'string' || contents instanceof Uint8Array) {
    await target.disk.put(target.prefix + key, contents, write)
  } else {
    await target.disk.putStream(target.prefix + key, contents, write)
  }
  return { purpose, key }
}

/**
 * Stores contents under a name made from them (their sha256 in hex), so
 * the same file stored again in the same month lands on the same key.
 * `existed` says the key was there already (stored by someone else, or
 * earlier): whoever did not create a key must not delete it.
 */
export async function putNamedFile(
  purpose: StoragePurpose,
  name: string,
  contents: Uint8Array,
  options: PutOptions = {}
): Promise<StoredFile & { existed: boolean }> {
  if (!CONTENT_NAME.test(name)) throw new Error('A content name is a sha256 in hex')
  const key = newKey(purpose, options, name)
  const target = await diskFor(purpose)
  const existed = await target.disk.exists(target.prefix + key)
  const write = options.contentType ? { contentType: options.contentType } : {}
  await target.disk.put(target.prefix + key, contents, write)
  return { purpose, key, existed }
}

/** Every file of a purpose with when it was last written (the prune jobs). */
export async function listFiles(
  purpose: StoragePurpose
): Promise<{ key: string; lastModified: Date }[]> {
  const target = await diskFor(purpose)
  const out: { key: string; lastModified: Date }[] = []
  let paginationToken: string | undefined
  do {
    const page = await target.disk.listAll(target.prefix + storagePurposes[purpose].folder, {
      recursive: true,
      paginationToken,
    })
    for (const entry of page.objects) {
      if (!entry.isFile) continue
      const key = entry.key.startsWith(target.prefix)
        ? entry.key.slice(target.prefix.length)
        : entry.key
      if (!isKeyOf(purpose, key)) continue
      const meta = await entry.getMetaData()
      out.push({ key, lastModified: new Date(meta.lastModified) })
    }
    paginationToken = page.paginationToken
  } while (paginationToken)
  return out
}

/** Moves a file from the local filesystem (an upload's tmp path) into storage. */
export async function putLocalFile(
  purpose: StoragePurpose,
  path: string,
  options: PutOptions = {}
): Promise<StoredFile> {
  const key = newKey(purpose, options)
  const target = await diskFor(purpose)
  const write = options.contentType ? { contentType: options.contentType } : {}
  await target.disk.moveFromFs(path, target.prefix + key, write)
  return { purpose, key }
}

async function located(file: StoredFile) {
  assertKey(file)
  const target = await diskFor(file.purpose)
  return { target, path: target.prefix + file.key }
}

export async function fileExists(file: StoredFile) {
  const { target, path } = await located(file)
  return target.disk.exists(path)
}

export async function readFileBytes(file: StoredFile) {
  const { target, path } = await located(file)
  return target.disk.getBytes(path)
}

export async function readFileStream(file: StoredFile) {
  const { target, path } = await located(file)
  return target.disk.getStream(path)
}

export async function fileMetaData(file: StoredFile) {
  const { target, path } = await located(file)
  return target.disk.getMetaData(path)
}

export async function deleteFile(file: StoredFile) {
  const { target, path } = await located(file)
  await target.disk.delete(path)
}

/** signedUrlFor's by-pattern overload, which the generated route types hide. */
type PatternSigner = (
  pattern: string,
  params: undefined,
  options: {
    disableRouteLookup: true
    qs: Record<string, string>
    expiresIn: string
    purpose: string
    prefixUrl: string
  }
) => string
const signPattern = signedUrlFor as unknown as PatternSigner

/* ----------------------------------------------------------------------
 * Links
 * -------------------------------------------------------------------- */

/** Areas with a download route and the guard whose user a link is bound to. */
export type DownloadArea = 'app' | 'admin'

export type DownloadViewer = { area: DownloadArea; userId: number | string }

/**
 * A signed download link for one file, bound to one signed-in user and
 * valid for at most `security.download_link_seconds` (Pemilik's
 * setting, five minutes by default). Check the user's right to the file
 * BEFORE calling this; the route then checks the signature, the
 * expiry and that the same user is signed in.
 */
export async function downloadUrl(
  file: StoredFile,
  viewer: DownloadViewer,
  options: { fileName?: string; expiresInSeconds?: number } = {}
) {
  assertKey(file)
  const longest = await settings.get<number>('security.download_link_seconds')
  const seconds = Math.max(1, Math.min(options.expiresInSeconds ?? longest, longest))
  const qs: Record<string, string> = {
    p: file.purpose,
    f: file.key,
    // The signature covers path and query, not the host: the area is
    // signed too, so an app. link never opens for a staff user on admin.
    a: viewer.area,
    u: String(viewer.userId),
  }
  if (options.fileName) qs.n = options.fileName
  // By pattern, so the link needs no generated route types; the route
  // (start/routes/files.ts) checks the same signature.
  return signPattern(DOWNLOAD_PATH, undefined, {
    disableRouteLookup: true,
    qs,
    expiresIn: `${seconds}s`,
    purpose: DOWNLOAD_SIGNATURE_PURPOSE,
    prefixUrl: areaUrl(viewer.area, ''),
  })
}

/**
 * Path of a publicly readable file (Kabar images), served by the app on
 * the host the page is on, so the page's `img-src 'self'` allows it.
 */
export function publicPath(file: StoredFile) {
  assertKey(file)
  if (!storagePurposes[file.purpose].publicRead) {
    throw new Error(`Purpose "${file.purpose}" is not publicly readable`)
  }
  return `/berkas/umum/${file.key}`
}
