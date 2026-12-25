import type { Json } from '../import/context.js'
import type { DataFile } from './files.js'
import {
  PartList,
  fileKey,
  fingerprint,
  isJson,
  readApproval,
  shorten,
  textOf,
  withoutReviewKeys,
  type FilePortion,
} from './portion.js'

/** The kind of a file portion; null for the files the curriculum portions cover (§3.2). */
export function kindOfFile(path: string): FilePortion['kind'] | null {
  if (path === 'curriculum/subjects.json') return 'subjects'
  if (path.startsWith('calendar/')) return 'calendar'
  if (path.startsWith('catalogs/')) return 'catalog'
  if (/^taxonomy\/regulations[^/]*\.json$/.test(path)) return 'regulation_registry'
  if (path.startsWith('taxonomy/')) return 'taxonomy'
  if (path.startsWith('regulations/')) return 'regulation'
  if (path.startsWith('profiles/')) return 'profile'
  return null
}

/** The title staff see: the file's own title, else one made from its kind. Data, like a version name. */
function titleOf(path: string, data: Json) {
  const meta = isJson(data.meta) ? data.meta : {}
  const source = isJson(data.source) ? data.source : {}
  const own = textOf(data.title) ?? textOf(meta.title) ?? textOf(data.name) ?? textOf(source.title)
  if (own) return own
  if (path === 'curriculum/subjects.json') return 'Daftar mata pelajaran'
  if (path === 'profiles/levels.json') return 'Daftar jenjang'
  if (path.startsWith('profiles/') && typeof data.level === 'string') {
    const [version] = Array.isArray(data.versions) ? (data.versions as Json[]) : []
    return `Profil jenjang ${textOf(version?.label) ?? data.level.toUpperCase()}`
  }
  const holidays = /national-holidays-(\d{4})-(\d{4})/.exec(path)
  if (holidays) return `Hari libur nasional ${holidays[1]}/${holidays[2]}`
  return path
}

const nameKeys = ['code', 'key', 'slug', 'id', 'number'] as const

function itemName(item: unknown, position: number) {
  if (isJson(item)) {
    for (const key of nameKeys) {
      const value = item[key]
      if (typeof value === 'number' || textOf(value)) return String(value)
    }
  }
  return String(position + 1)
}

function itemLabel(item: unknown, name: string) {
  return (isJson(item) ? (textOf(item.name) ?? textOf(item.title)) : textOf(item)) ?? name
}

/** The contents of a file without what describes its review (§4.1). */
export function fileContent(data: Json): Json {
  const content = withoutReviewKeys(data)
  if (isJson(content.meta)) content.meta = withoutReviewKeys(content.meta)
  return content
}

export function filePortion(file: DataFile): FilePortion | null {
  const kind = kindOfFile(file.path)
  if (!kind) return null
  const content = fileContent(file.data)
  const list = new PartList()
  for (const [key, value] of Object.entries(content)) {
    if (Array.isArray(value) && value.length > 0) {
      for (const [position, item] of value.entries()) {
        const name = itemName(item, position)
        list.add({
          key: `${key}:${name}`,
          label: itemLabel(item, name),
          kind: 'item',
          content: item,
        })
      }
    } else {
      list.add({
        key,
        label: (isJson(value) ? (textOf(value.name) ?? textOf(value.title)) : null) ?? key,
        kind: 'value',
        content: value,
      })
    }
  }
  const meta = isJson(file.data.meta) ? file.data.meta : {}
  return {
    key: fileKey(file.path),
    kind,
    sourcePath: file.path,
    title: shorten(titleOf(file.path, file.data)),
    fingerprint: fingerprint(content),
    parts: list.parts,
    ...readApproval(file.data.review ?? meta.review),
    sources: [file.path],
    usedByLevels: [],
    versionCodes: [],
  }
}
