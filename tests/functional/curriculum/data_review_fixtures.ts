import { createHash } from 'node:crypto'
import { cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import { getActiveTest } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import type { Json } from '../../../app/curriculum/import/context.js'
import type { VersionMeta } from '../../../app/curriculum/models/curriculum_version.js'
import { defaultCurriculumFiles } from '../../../app/curriculum/data_files.js'
import type { CurriculumPortion, Portion } from '../../../app/curriculum/data_review/portion.js'
import { currentPortions, loadPortions } from '../../../app/curriculum/data_review/portions.js'
import { reviewedDirectories } from '../../../app/curriculum/data_review/files.js'
import { tempDir } from './fixtures.js'

/** A copy of the data under review in a temporary folder, to change freely. */
export async function copyData() {
  const root = await tempDir('data-review')
  for (const directory of reviewedDirectories) {
    await cp(app.makePath('docs/data', directory), join(root, directory), { recursive: true })
  }
  return root
}

export async function readData(root: string, path: string) {
  return JSON.parse(await readFile(join(root, path), 'utf8')) as Json
}

export async function editData(root: string, path: string, change: (data: any) => void) {
  const data = await readData(root, path)
  change(data)
  await writeFile(join(root, path), JSON.stringify(data))
}

const kindOf = (code: string) =>
  code.startsWith('CP-') ? 'cp' : code.startsWith('SIGRAK-') ? 'topics' : 'structure'

/**
 * Records the default files of `root` as imported, as `curriculum:import`
 * does in `meta.files`, without the slow import itself (that one has its
 * own tests, and the end-to-end test here runs it). `only` names the
 * files of a partial import, as paths under `root`.
 */
export async function recordImported(root: string, only?: string[]) {
  const versions = new Map<string, Record<string, unknown>>()
  for (const file of defaultCurriculumFiles) {
    if (only && !only.includes(file.replace('docs/data/', ''))) continue
    const path = join(root, file.replace('docs/data/', ''))
    const content = await readFile(path)
    const data = JSON.parse(content.toString('utf8')) as Json
    if (!data.version_code) continue
    const code = String(data.version_code)
    const files = versions.get(code) ?? {}
    files[path] = {
      sha256: createHash('sha256').update(content).digest('hex'),
      dataset: data.dataset,
    }
    versions.set(code, files)
  }
  const now = new Date()
  for (const [code, files] of versions) {
    await db
      .table('curriculum_versions')
      .insert({
        code,
        kind: kindOf(code),
        name: code,
        status: 'active',
        published_at: now,
        meta: JSON.stringify({ files }),
        created_at: now,
        updated_at: now,
      })
      .knexQuery.onConflict('code')
      .merge(['meta', 'updated_at'])
  }
}

/** The tests whose view of docs/data is changed already. */
const changed = new WeakSet<object>()

/**
 * Changes which portions the console finds in docs/data, until the test
 * ends: it works on the set `currentPortions` keeps in memory, so
 * publishing can be tested without the real files behind each version.
 */
export async function changeFiles(change: (portions: Map<string, Portion>) => void) {
  const { portions, files } = await currentPortions()
  const active = getActiveTest()
  if (!active) throw new Error('changeFiles needs a running test, which puts the files back')
  if (!changed.has(active)) {
    changed.add(active)
    const real = [...portions]
    const realFiles = [...files]
    active.cleanup(() => {
      files.splice(0, files.length, ...realFiles)
      portions.clear()
      for (const [key, portion] of real) portions.set(key, portion)
    })
  }
  change(portions)
}

/**
 * Makes the files a version was imported from count as data files, for
 * versions made from temporary ones. Each takes the place of a file that
 * belongs to no version, under its path: `currentPortions` reads all
 * files again when a path in the list is not on disk. Call it after
 * `changeFiles`, which puts the files back.
 */
export async function knowFiles(versionCodes: string[]) {
  const { files } = await currentPortions()
  const rows = (await db
    .connection('owner')
    .from('curriculum_versions')
    .whereIn('code', versionCodes)
    .select('code', 'meta')) as { code: string; meta: VersionMeta }[]
  for (const { code, meta } of rows) {
    for (const [name, { sha256 }] of Object.entries(meta.files ?? {})) {
      if (files.some((file) => file.name === name && file.data.version_code === code)) continue
      const spare = files.findIndex(({ data }) => !data.version_code)
      files[spare] = { path: files[spare].path, name, sha256, data: { version_code: code } }
    }
  }
}

/** Lets docs/data hold only these real portions, all of them imported. */
export function onlyPortions(...keys: string[]) {
  return changeFiles((portions) => {
    for (const [key, portion] of [...portions]) {
      if (keys.includes(key)) portions.set(key, { ...portion, sources: [] })
      else portions.delete(key)
    }
  })
}

/**
 * A curriculum portion in the table, approved by Pemilik unless told
 * otherwise, for tests that need a version with (or without) approved
 * portions and not the files behind them. For the console docs/data
 * holds the portions made this way (not a missing one) and no others.
 * Returns its key.
 */
export async function createPortion(
  versionCode: string,
  subjectCode: string,
  fields: Record<string, unknown> = {}
) {
  const now = new Date()
  const key = `curriculum:${versionCode}:${subjectCode}:A`
  await db
    .connection('owner')
    .table('data_review_units')
    .insert({
      key,
      kind: 'curriculum',
      version_code: versionCode,
      subject_code: subjectCode,
      phase: 'A',
      level: 'sd',
      used_by_levels: [],
      version_codes: [versionCode],
      title: `${subjectCode}, SD Fase A`,
      fingerprint: 'a'.repeat(64),
      content_changed_at: now,
      owner_approved_at: now,
      created_at: now,
      updated_at: now,
      ...fields,
    })
  const active = getActiveTest()
  // A group's setup asks for the row only.
  if (!active) return key
  const first = !changed.has(active)
  const versionCodes = (fields.version_codes as string[] | undefined) ?? [versionCode]
  await changeFiles((portions) => {
    if (first) portions.clear()
    if (fields.missing_since) return
    portions.set(key, {
      key,
      kind: 'curriculum',
      versionCode,
      subjectCode,
      phase: 'A',
      level: 'sd',
      usedByLevels: [],
      versionCodes,
      title: `${subjectCode}, SD Fase A`,
      fingerprint: 'a'.repeat(64),
      parts: [],
      approval: null,
      namesValidator: false,
      sources: [],
    } satisfies CurriculumPortion)
  })
  await knowFiles(versionCodes)
  return key
}

let realPortions: ReturnType<typeof loadPortions> | undefined

/**
 * A portion of docs/data as a first sync records it (not approved yet),
 * with its component versions, without syncing all others. Its contents
 * match the files, so it can be reviewed. Returns its id.
 */
export async function createRealPortion(
  key: string,
  fields: Record<string, unknown> = {},
  versionStatus: 'draft' | 'active' | 'retired' = 'active'
) {
  const { portions } = await (realPortions ??= loadPortions())
  const portion = portions.get(key)
  if (!portion) throw new Error(`No portion ${key} in docs/data`)
  const owner = db.connection('owner')
  const now = new Date()
  for (const code of portion.versionCodes) {
    await owner
      .table('curriculum_versions')
      .insert({
        code,
        kind: kindOf(code),
        name: code,
        status: versionStatus,
        published_at: versionStatus === 'draft' ? null : now,
        meta: '{}',
        created_at: now,
        updated_at: now,
      })
      .knexQuery.onConflict('code')
      .ignore()
  }
  const [row] = (await owner
    .table('data_review_units')
    .insert({
      key,
      kind: portion.kind,
      ...(portion.kind === 'curriculum'
        ? {
            version_code: portion.versionCode,
            subject_code: portion.subjectCode,
            phase: portion.phase,
            level: portion.level,
          }
        : { source_path: portion.sourcePath }),
      used_by_levels: portion.usedByLevels,
      version_codes: portion.versionCodes,
      title: portion.title,
      fingerprint: portion.fingerprint,
      content_changed_at: now,
      created_at: now,
      updated_at: now,
      ...fields,
    })
    .returning('id')) as { id: string | number }[]
  return Number(row.id)
}
