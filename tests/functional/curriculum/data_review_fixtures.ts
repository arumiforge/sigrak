import { createHash } from 'node:crypto'
import { cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import type { Json } from '../../../app/curriculum/import/context.js'
import { defaultCurriculumFiles } from '../../../app/curriculum/data_files.js'
import { loadPortions } from '../../../app/curriculum/data_review/portions.js'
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
 * own tests, and the end-to-end test here runs it).
 */
export async function recordImported(root: string) {
  const versions = new Map<string, Record<string, unknown>>()
  for (const file of defaultCurriculumFiles) {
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
      .merge(['meta'])
  }
}

/**
 * A curriculum portion in the table, approved by Pemilik unless told
 * otherwise, for tests that need a version with (or without) approved
 * portions and not the files behind them. Returns its key.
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
