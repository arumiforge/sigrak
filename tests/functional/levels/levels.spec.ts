import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import Region from '#models/region'
import {
  finalGrade,
  firstGrade,
  gradesOf,
  gradesOfPhase,
  levelsFile,
  offeredLevels,
  parseLevelReference,
  phaseOfGrade,
  phasesOf,
} from '#levels/level_service'
import { SCHOOL_LEVELS } from '#levels/school_levels'
import { scopeChangeValidator } from '#staff/validators'
import { createStaff, setStaffRoles } from '#tests/helpers'
import { levelRows } from '#tests/levels'
import { addItems, createPackage, keys, layerFixtures, resolveFor } from '#tests/layers'
import { ClassSubjects } from '../../../app/school_year/class_subjects.js'
import { useCurriculum } from '../school_year/fixtures.js'

/** Every SQL statement the level migration's `up()` sends, without running it. */
async function migrationSql() {
  const { default: Migration } =
    await import('../../../database/migrations/1765300000001_create_school_levels_tables.js')
  const statements: string[] = []
  const recorder = {
    debug: false,
    schema: {
      raw(sql: string) {
        statements.push(sql)
        return this
      },
    },
  }
  await new Migration(recorder as never, 'level migration').up()
  return statements
}

/**
 * The level reference (D-618): `levels.json` and the `school_levels`
 * and `curriculum_phases` rows agree, the level service reads the
 * grades and phases from it, unknown levels are refused, and a row
 * for several levels is found for each of them.
 */
test.group('Levels | reference', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test("the migration's literal rows equal levels.json", async ({ assert }) => {
    // Runs the migration's own INSERT statements into temporary tables of the
    // same shape (they shadow the real ones inside this transaction), so the
    // rows written on a real server are compared with the file, not with the
    // rows the test bootstrap refills from it.
    const statements = await migrationSql()
    const inserts = (table: string) => {
      const found = statements.filter((sql) => sql.trim().startsWith(`INSERT INTO ${table} `))
      assert.lengthOf(found, 1, table)
      return found[0]
    }
    const rows = levelRows()
    const trx = await db.connection('owner').transaction()
    try {
      for (const table of ['school_levels', 'curriculum_phases']) {
        await trx.rawQuery(
          `CREATE TEMPORARY TABLE ${table} (LIKE public.${table} INCLUDING ALL) ON COMMIT DROP`
        )
        await trx.rawQuery(inserts(table))
      }
      const levels = await trx.rawQuery(
        'SELECT code, first_grade, last_grade, final_grade, offered, sort FROM pg_temp.school_levels ORDER BY sort'
      )
      const phases = await trx.rawQuery(
        'SELECT code, first_grade, last_grade FROM pg_temp.curriculum_phases ORDER BY code'
      )
      assert.deepEqual(levels.rows, rows.schoolLevels)
      assert.deepEqual(phases.rows, rows.curriculumPhases)
    } finally {
      await trx.rollback()
    }
  })

  test("the migration turns existing 'both', 'sd' and 'mi' rows into level arrays", async ({
    assert,
  }) => {
    // Runs the migration's own statements for subjects, layer packages and
    // proposals: subjects and packages on temporary tables in the shape
    // before the migration (they shadow the real ones in this transaction),
    // proposals on the real table, so its guard trigger runs too.
    await layerFixtures()
    const staff = await createStaff(['content'])
    const kudus = await Region.findByOrFail('kemendagriCode', '33.19')
    const recorded = await migrationSql()
    const statements = recorded.filter((sql) =>
      /^(ALTER TABLE (subjects|layer_packages)\s|UPDATE layer_proposals\s)/.test(sql.trim())
    )
    assert.lengthOf(statements, 7)
    const trx = await db.connection('owner').transaction()
    try {
      await trx.rawQuery(`
        CREATE TEMPORARY TABLE subjects (
          code text PRIMARY KEY,
          school_level varchar(4) NOT NULL,
          CONSTRAINT subjects_school_level_check CHECK (school_level IN ('sd', 'mi', 'both'))
        ) ON COMMIT DROP`)
      await trx.rawQuery(`
        CREATE TEMPORARY TABLE layer_packages (
          code text PRIMARY KEY,
          kind varchar(16) NOT NULL DEFAULT 'official',
          level_scope varchar(4) NOT NULL DEFAULT 'both',
          CONSTRAINT layer_packages_level_scope_check CHECK (level_scope IN ('sd', 'mi', 'both'))
        ) ON COMMIT DROP`)
      for (const table of ['subjects', 'layer_packages']) {
        const column = table === 'subjects' ? 'school_level' : 'level_scope'
        await trx.rawQuery(
          `INSERT INTO ${table} (code, ${column}) VALUES ('BOTH', 'both'), ('SD', 'sd'), ('MI', 'mi')`
        )
      }
      // A school's own package covers every level (D-618), whatever it had.
      await trx.rawQuery(
        `INSERT INTO layer_packages (code, kind, level_scope) VALUES ('SCHOOL', 'school', 'sd')`
      )
      const proposal = (action: string, payload: object) => ({
        domain: 'extracurricular',
        target_layer: 'regency',
        region_id: kudus.id,
        action,
        item_key: action === 'create_package' ? null : 'X-1',
        payload: JSON.stringify(payload),
        status: 'submitted',
        proposed_by_staff_id: staff.id,
        submitted_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      })
      const fields = {
        kind: 'official',
        name: 'Uji',
        line: 'all',
        applies_from_school_year: '2026/2027',
      }
      const ids = (await trx
        .table('layer_proposals')
        .insert([
          proposal('create_package', { ...fields, level_scope: 'both' }),
          proposal('create_package', { ...fields, level_scope: 'mi' }),
          proposal('create_package', { ...fields, levels: ['sd'] }),
          proposal('revise', { level_scope: 'both' }),
        ])
        .returning('id')) as { id: number }[]

      for (const sql of statements) await trx.rawQuery(sql)

      const levelsOf = async (table: string) => {
        const result = await trx.rawQuery(`SELECT code, levels FROM pg_temp.${table} ORDER BY code`)
        return result.rows
      }
      const expected = [
        { code: 'BOTH', levels: ['sd', 'mi'] },
        { code: 'MI', levels: ['mi'] },
        { code: 'SD', levels: ['sd'] },
      ]
      assert.deepEqual(await levelsOf('subjects'), expected)
      assert.deepEqual(await levelsOf('layer_packages'), [
        expected[0],
        expected[1],
        { code: 'SCHOOL', levels: ['sd', 'mi', 'smp', 'mts'] },
        expected[2],
      ])

      const payloads = await trx
        .from('layer_proposals')
        .whereIn(
          'id',
          ids.map((row) => row.id)
        )
        .orderBy('id')
        .select('payload')
      assert.deepEqual(
        payloads.map((row: { payload: object }) => row.payload),
        [
          { ...fields, levels: ['sd', 'mi'] },
          { ...fields, levels: ['mi'] },
          { ...fields, levels: ['sd'] },
          { level_scope: 'both' },
        ]
      )
    } finally {
      await trx.rollback()
    }
  })

  test('levels.json equals the school_levels and curriculum_phases rows', async ({ assert }) => {
    const owner = db.connection('owner')
    const rows = levelRows()
    const levels = await owner
      .from('school_levels')
      .select('code', 'first_grade', 'last_grade', 'final_grade', 'offered', 'sort')
      .orderBy('sort')
    const phases = await owner
      .from('curriculum_phases')
      .select('code', 'first_grade', 'last_grade')
      .orderBy('code')
    assert.deepEqual(levels, rows.schoolLevels)
    assert.deepEqual(phases, rows.curriculumPhases)
    assert.deepEqual(
      levels.map((row: { code: string }) => row.code),
      [...SCHOOL_LEVELS]
    )

    // Every grade of a level sits in exactly one of its phases.
    const file = parseLevelReference(JSON.parse(readFileSync(levelsFile(), 'utf8')))
    for (const level of file.levels) {
      const covered = level.phases.flatMap((phase) => gradesOfPhase(phase))
      assert.deepEqual(covered, gradesOf(level.code), level.code)
    }
  })

  test('the level service gives grades, final grade and phases per level', ({ assert }) => {
    assert.deepEqual(offeredLevels(), ['sd', 'mi'])
    assert.deepEqual(gradesOf('sd'), [1, 2, 3, 4, 5, 6])
    assert.deepEqual(gradesOf('mts'), [7, 8, 9])
    assert.equal(firstGrade('smp'), 7)
    assert.equal(finalGrade('mi'), 6)
    assert.equal(finalGrade('smp'), 9)
    assert.deepEqual(phasesOf('sd'), ['A', 'B', 'C'])
    assert.deepEqual(phasesOf('smp'), ['D'])
    assert.equal(phaseOfGrade(5), 'C')
    assert.equal(phaseOfGrade(8), 'D')
    assert.deepEqual(gradesOfPhase('B'), [3, 4])
  })

  test('the app connection only reads school_levels and curriculum_phases', async ({ assert }) => {
    const app = db.connection()
    assert.lengthOf(await app.from('school_levels').select('code'), SCHOOL_LEVELS.length)
    await assert.rejects(
      () =>
        app.table('school_levels').insert({
          code: 'sma',
          first_grade: 10,
          last_grade: 12,
          final_grade: 12,
          offered: false,
          sort: 9,
        }),
      /permission denied/
    )
    await assert.rejects(
      () => app.from('school_levels').where('code', 'smp').update({ offered: true }),
      /permission denied/
    )
    await assert.rejects(
      () => app.table('curriculum_phases').insert({ code: 'E', first_grade: 10, last_grade: 10 }),
      /permission denied/
    )
    await assert.rejects(
      () => app.from('curriculum_phases').where('code', 'A').update({ last_grade: 3 }),
      /permission denied/
    )
    const smp = await db.connection('owner').from('school_levels').where('code', 'smp').first()
    assert.isFalse(smp.offered)
  })

  test('an unknown level in a staff scope is refused by the form and the database', async ({
    assert,
  }) => {
    await assert.rejects(() => scopeChangeValidator.validate({ levels: ['sma'] }))
    const valid = await scopeChangeValidator.validate({ levels: ['smp', 'mi'] })
    assert.deepEqual(valid.levels, ['smp', 'mi'])

    const staff = await createStaff(['content'])
    await assert.rejects(
      () =>
        db
          .connection('owner')
          .from('staff_role_assignments')
          .where('staff_user_id', staff.id)
          .update({ levels: ['sd', 'sma'] }),
      /staff_role_assignments_levels_known/
    )
    await setStaffRoles(staff, ['content'], { levels: ['mts'] })
    assert.deepEqual(staff.roleAssignments[0].levels, ['mts'])
  })

  test('an unknown level is refused on schools and layer packages', async ({ assert }) => {
    await assert.rejects(
      () => createPackage({ layer: 'national', levels: ['sd', 'sma' as 'sd'] }),
      /layer_packages_levels_known/
    )
    await assert.rejects(
      () => createPackage({ layer: 'national', levels: [] }),
      /layer_packages_levels_check/
    )
    const { sdJati } = await layerFixtures()
    await assert.rejects(
      () => db.connection('owner').from('schools').where('id', sdJati.id).update({ level: 'sma' }),
      /schools_level_foreign/
    )
  })

  test('a package for SD and MI reaches both; one for SD only skips MI', async ({ assert }) => {
    const { sdJati, miJati } = await layerFixtures()
    await addItems(await createPackage({ layer: 'national', levels: ['sd', 'mi'] }), [
      { key: 'BOTH' },
    ])
    await addItems(await createPackage({ layer: 'national', levels: ['sd'] }), [{ key: 'SD-ONLY' }])
    const sd = await resolveFor(sdJati)
    const mi = await resolveFor(miJati)
    assert.deepEqual(keys(sd.items), ['BOTH', 'SD-ONLY'])
    assert.deepEqual(keys(mi.items), ['BOTH'])
  })
})

test.group('Levels | subjects for several levels', (group) => {
  useCurriculum(group)

  test('a subject for SD and MI is listed for both; level subjects stay apart', async ({
    assert,
  }) => {
    const codes = async (level: 'sd' | 'mi') => {
      const list = await new ClassSubjects().forGrade(
        { level, regionProvince: null },
        '2026/2027',
        4
      )
      return list.subjects.map((subject) => subject.code)
    }
    const sd = await codes('sd')
    const mi = await codes('mi')
    for (const code of ['BIN', 'MTK', 'PP']) {
      assert.include(sd, code)
      assert.include(mi, code)
    }
    assert.include(sd, 'PAI')
    assert.notInclude(mi, 'PAI')
    assert.include(mi, 'QH')
    assert.notInclude(sd, 'QH')
  })
})
