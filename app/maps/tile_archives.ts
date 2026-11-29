import app from '@adonisjs/core/services/app'
import type { HttpContext } from '@adonisjs/core/http'
import { Exception } from '@adonisjs/core/exceptions'
import type { MapsConfig } from '#config/maps'
import { publicDisk } from '#services/storage/storage'

/**
 * The map tile archives on the public disk (RS-14, D-437, D-484):
 * `maps/index.json` written by scripts/data/boundaries/tiles.sh names
 * the current boundary archive, its bounds index and an optional
 * basemap. File names carry the edition and a content hash, so a file
 * never changes once published and may be cached for a year.
 *
 * `serveArchive` streams an archive with HTTP Range support (PMTiles
 * reads a 16 KB header, then the directories and tiles it needs).
 */

export type TileIndex = {
  version: 1
  boundaries: {
    file: string
    bounds: string
    edition: string
    /** Province codes the archive covers (e.g. ["33"]); see coveredProvinces. */
    provinces?: string[]
    bytes: number
    layer_bytes: Record<string, number>
    features: Record<'kabupaten' | 'kecamatan' | 'desa', number>
    tippecanoe: string
  }
  basemap: { file: string; bytes: number; build: string; maxzoom: number } | null
}

export type Bounds = [west: number, south: number, east: number, north: number]

/** File names tiles.sh writes: lower-case words, digits and dashes. */
const FILE = /^[a-z0-9][a-z0-9-]{0,120}\.(pmtiles|bounds\.json)$/

/** A Kemendagri province code. */
const PROVINCE = /^\d{2}$/

function settings() {
  return app.config.get<MapsConfig>('maps')
}

function missing(): never {
  throw new Exception('Map file not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
}

async function onDisk(name: string) {
  const disk = await publicDisk()
  return { disk: disk.disk, path: `${disk.prefix}${settings().folder}/${name}` }
}

async function located(file: string) {
  if (!FILE.test(file)) missing()
  return onDisk(file)
}

let cachedIndex: { at: number; index: TileIndex | null } | null = null
let cachedBounds: { file: string; bounds: Map<string, Bounds> } | null = null

/** Forgets the cached index and bounds (tests). */
export function resetTileIndex() {
  cachedIndex = null
  cachedBounds = null
}

export function isTileIndex(value: unknown): value is TileIndex {
  const index = value as TileIndex | null
  return (
    index?.version === 1 &&
    typeof index.boundaries?.file === 'string' &&
    FILE.test(index.boundaries.file) &&
    FILE.test(index.boundaries.bounds) &&
    (index.basemap === null || FILE.test(index.basemap?.file ?? '')) &&
    (index.boundaries.provinces === undefined ||
      (Array.isArray(index.boundaries.provinces) &&
        index.boundaries.provinces.every(
          (code) => typeof code === 'string' && PROVINCE.test(code)
        )))
  )
}

/**
 * Province codes the published archive covers. An index from before
 * D-493 has no `provinces`; tiles.sh then built Jawa Tengah only (D-492).
 */
export function coveredProvinces(index: TileIndex | null): string[] {
  if (!index) return []
  return index.boundaries.provinces ?? ['33']
}

/** The current `maps/index.json`, or null while no tiles are published. */
export async function readTileIndex(): Promise<TileIndex | null> {
  const now = Date.now()
  if (cachedIndex && now - cachedIndex.at < settings().indexCacheSeconds * 1000) {
    return cachedIndex.index
  }
  let index: TileIndex | null = null
  try {
    const { disk, path } = await onDisk('index.json')
    if (await disk.exists(path)) {
      const parsed: unknown = JSON.parse(await disk.get(path))
      index = isTileIndex(parsed) ? parsed : null
    }
  } catch {
    index = null
  }
  cachedIndex = { at: now, index }
  return index
}

/** Files the index names; nothing else on the disk is served or published. */
export function indexedFiles(index: TileIndex | null) {
  if (!index) return new Set<string>()
  const files = [index.boundaries.file, index.boundaries.bounds]
  if (index.basemap) files.push(index.basemap.file)
  return new Set(files)
}

/** Where the browser reads an archive: the public URL, or the app's route. */
export function archiveUrl(file: string, appRoute: (file: string) => string) {
  const base = settings().publicBaseUrl
  return base ? `${base}/${file}` : appRoute(file)
}

/** [west, south, east, north] of a region code, from the bounds index. */
export async function boundsOf(code: string): Promise<Bounds | null> {
  const index = await readTileIndex()
  if (!index) return null
  if (cachedBounds?.file !== index.boundaries.bounds) {
    const { disk, path } = await located(index.boundaries.bounds)
    const raw = JSON.parse(await disk.get(path)) as Record<string, Bounds>
    cachedBounds = { file: index.boundaries.bounds, bounds: new Map(Object.entries(raw)) }
  }
  return cachedBounds.bounds.get(code) ?? null
}

export type ByteRange = { start: number; end: number }

/**
 * One byte range from a `Range` header for a file of `size` bytes
 * (RFC 9110 §14.1.2): `bytes=a-b`, `bytes=a-` or `bytes=-n`. Returns
 * null without a header, 'invalid' for a header this server ignores
 * (several ranges, other units: the whole file is sent), and
 * 'unsatisfiable' for a range outside the file.
 */
export function parseRange(
  header: string | undefined,
  size: number
): ByteRange | null | 'invalid' | 'unsatisfiable' {
  if (!header) return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!match || (match[1] === '' && match[2] === '')) return 'invalid'
  if (match[1] === '') {
    const suffix = Number(match[2])
    if (suffix === 0) return 'unsatisfiable'
    return { start: Math.max(0, size - suffix), end: size - 1 }
  }
  const start = Number(match[1])
  const end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1)
  if (start >= size || end < start) return 'unsatisfiable'
  return { start, end }
}

/**
 * Streams a published archive or bounds file with Range support.
 * Archives are immutable (hashed names): cached for a year. Staff-only
 * for the spike (the route sits behind the staff guard), so `private`.
 */
export async function serveArchive(ctx: HttpContext, file: string) {
  const index = await readTileIndex()
  if (!indexedFiles(index).has(file)) missing()
  const { disk, path } = await located(file)
  if (!(await disk.exists(path))) missing()
  const metadata = await disk.getMetaData(path)
  const size = metadata.contentLength
  const { response } = ctx

  response.header('Accept-Ranges', 'bytes')
  response.header('Cache-Control', 'private, max-age=31536000, immutable')
  response.header('ETag', `"${file}"`)
  response.header('X-Content-Type-Options', 'nosniff')
  response.type(file.endsWith('.json') ? 'application/json' : 'application/vnd.pmtiles')

  const range = parseRange(ctx.request.header('range'), size)
  if (range === 'unsatisfiable') {
    response.header('Content-Range', `bytes */${size}`)
    return response.status(416).send('')
  }
  if (range === null || range === 'invalid') {
    response.header('Content-Length', String(size))
    return response.stream(await disk.getStream(path))
  }
  response.status(206)
  response.header('Content-Range', `bytes ${range.start}-${range.end}/${size}`)
  response.header('Content-Length', String(range.end - range.start + 1))
  return response.stream(await disk.getStream(path, { range }))
}
