import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import string from '@adonisjs/core/helpers/string'
import { RLS_TABLES } from '#tests/rls_tables'

/**
 * Static guard for the database walls (R3-12). It reads every file in
 * `app/` (outside `app/tenancy/`, which builds the transactions) and
 * fails on:
 *
 * 1. a `db.from(` / `db.query(` / `db.rawQuery(` / `db.table(` (and
 *    `insertQuery`, `modelQuery`, `knexQuery`, `knexRawQuery`,
 *    `transaction`) whose statement names a table with row-level
 *    security (`tests/rls_tables.ts`) in a string. Such a query runs on
 *    the app login without a tenant, so it sees no school rows: move it
 *    into `tenantTransaction` / `staffTransaction` /
 *    `staffReadTransaction` and use `trx.`. A call on
 *    `db.connection(…)` passes only with a `//` comment on the line
 *    above saying why (an explicit, commented override);
 * 2. a model of a table with RLS that is not on the tenant connection
 *    (`withSchoolScope`, `withTenantConnection` or
 *    `static connection = TENANT_CONNECTION`), because outside a tenant
 *    transaction it would read without one;
 * 3. `withOwnerConnection` or `OWNER_CONNECTION` in `app/`: the owner
 *    login belongs to commands, seeders and tests only.
 *
 * The statement is the call with the chain that follows it, so a join
 * onto an RLS table counts too. Table names are matched inside string
 * literals only. A false positive gets a line in ALLOWED with a reason.
 */
const ALLOWED: { file: string; reason: string }[] = []

const GUARDED = [
  'from',
  'query',
  'rawQuery',
  'table',
  'insertQuery',
  'modelQuery',
  'knexQuery',
  'knexRawQuery',
  'transaction',
]
const CALL = new RegExp(
  String.raw`\bdb\s*\.\s*(?:connection\s*\(([^)]*)\)\s*\.\s*)?(${GUARDED.join('|')})\s*\(`,
  'g'
)
const RLS = new RegExp(String.raw`(?<![\w.])(${RLS_TABLES.join('|')})(?![\w])`)

async function sourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) return sourceFiles(path)
      return entry.name.endsWith('.ts') ? [path] : []
    })
  )
  return files.flat()
}

/**
 * The text of the call that starts at `from` (just after its opening
 * parenthesis) and of the chain after it, and the string literals in it.
 */
export function statementAt(source: string, from: number) {
  let depth = 1
  let index = from
  const strings: string[] = []
  while (index < source.length) {
    const char = source[index]
    if (char === "'" || char === '"' || char === '`') {
      let end = index + 1
      while (end < source.length && source[end] !== char) {
        end += source[end] === '\\' ? 2 : 1
      }
      strings.push(source.slice(index + 1, end))
      index = end + 1
      continue
    }
    if (char === '/' && source[index + 1] === '/') {
      index = source.indexOf('\n', index)
      if (index === -1) break
      continue
    }
    if ('([{'.includes(char)) depth++
    if (')]}'.includes(char)) depth--
    index++
    if (depth === 0) {
      // The chain goes on with `.name(` (possibly on the next line).
      const rest = /^\s*\.\s*[\w$]+\s*(?:<[^>]*>)?\s*\(/.exec(source.slice(index))
      if (!rest) break
      index += rest[0].length
      depth = 1
    }
  }
  return { text: source.slice(from, index), strings }
}

export function violationsIn(path: string, source: string) {
  const found: string[] = []
  const lineOf = (offset: number) => source.slice(0, offset).split('\n').length

  for (const match of source.matchAll(CALL)) {
    const { strings } = statementAt(source, match.index + match[0].length)
    const table = strings.map((text) => RLS.exec(text)?.[1]).find(Boolean)
    if (!table) continue
    const line = lineOf(match.index)
    if (match[1] !== undefined) {
      const above = source.split('\n')[line - 2]?.trim() ?? ''
      if (above.startsWith('//')) continue
    }
    found.push(`${path}:${line} db.${match[2]}() touches ${table} outside a tenant transaction`)
  }

  // A model's table: its own `static table`, else Lucid's name from the class.
  const model = /export\s+default\s+class\s+(\w+)/.exec(source)?.[1]
  const table =
    /static\s+table\s*=\s*['"](\w+)['"]/.exec(source)?.[1] ??
    (model && /extends\s+(compose\(|\w*Schema\b|BaseModel\b)/.test(source)
      ? string.pluralize(string.snakeCase(model))
      : undefined)
  if (
    table &&
    (RLS_TABLES as readonly string[]).includes(table) &&
    !/withSchoolScope|withTenantConnection|static\s+connection\s*=\s*TENANT_CONNECTION/.test(source)
  ) {
    found.push(`${path}: model of ${table} (RLS) is not on the tenant connection`)
  }

  for (const match of source.matchAll(/\b(withOwnerConnection|OWNER_CONNECTION)\b/g)) {
    found.push(`${path}:${lineOf(match.index)} ${match[1]}: the owner login is not for app code`)
  }
  return found
}

test.group('Tenancy | static guard', () => {
  test('app code reads RLS tables only inside tenant or staff transactions', async ({ assert }) => {
    const root = app.makePath('app')
    const all = await sourceFiles(root)
    const files = all.filter((path) => !relative(root, path).startsWith('tenancy/'))
    assert.isAbove(files.length, 50)

    const violations: string[] = []
    for (const path of files) {
      const name = relative(app.makePath(), path)
      if (ALLOWED.some((entry) => entry.file === name)) continue
      violations.push(...violationsIn(name, await readFile(path, 'utf8')))
    }
    assert.deepEqual(violations, [], violations.join('\n'))
  })

  test('the guard finds what it is meant to find', ({ assert }) => {
    const bad = [
      `const rows = await db.from('classes').where('id', 1)`,
      `const rows = await db\n  .from('schools as s')\n  .join('school_memberships as m', 'm.school_id', 's.id')`,
      'await db.rawQuery(`SELECT * FROM timetable_slots WHERE id = ?`, [1])',
      `await db.connection('pg').table('help_requests').insert({})`,
      `await db.transaction(async (trx) => trx.from('invitations'))`,
      `export default class X extends BaseModel {\n  static table = 'exam_sessions'\n}`,
      `export default class SchoolMembership extends compose(SchoolMembershipSchema, withPublicId) {}`,
      `await withOwnerConnection(() => work())`,
    ]
    for (const source of bad) {
      assert.lengthOf(violationsIn('x.ts', source), 1, source)
    }

    const good = [
      `await trx.from('classes').where('id', 1)`,
      `await db.from('schools').where('id', 1)`,
      `const classes = await db.from('users')`,
      `// Owner: the importer writes the directory.\nawait db.connection(owner).table('help_requests')`,
      `export default class X extends compose(Schema, withSchoolScope) {\n  static table = 'classes'\n}`,
      `export default class School extends compose(SchoolSchema, withPublicId) {}`,
      `export default class Generation extends GenerationSchema {\n  static connection = TENANT_CONNECTION\n}`,
      `await db.from('generations_archive')`,
    ]
    for (const source of good) {
      assert.deepEqual(violationsIn('x.ts', source), [], source)
    }
  })
})
