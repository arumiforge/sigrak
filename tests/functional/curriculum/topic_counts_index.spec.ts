import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'

/**
 * R1-11: the topic count of SubjectsForGrade (one version set, one
 * grade) has an index that starts with both columns, so it no longer
 * reads the whole topics table on every Jadwal page.
 *
 * The test reads the index definition instead of an EXPLAIN plan: on the
 * nearly empty test table several indexes cost the same, so the planner's
 * choice between them is not stable.
 */
test.group('Curriculum | topic counts index', () => {
  test('topics has an index that starts with the version and the grade', async ({ assert }) => {
    const result = await db.connection('owner').rawQuery(
      `SELECT array_agg(a.attname::text ORDER BY k.ord) AS columns
         FROM pg_index i
         JOIN pg_class c ON c.oid = i.indexrelid
         CROSS JOIN LATERAL unnest(i.indkey) WITH ORDINALITY AS k(attnum, ord)
         JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum
        WHERE c.relname = ?
        GROUP BY c.relname`,
      ['topics_curriculum_version_id_grade_index']
    )
    const columns = (result.rows[0]?.columns ?? []) as string[]
    assert.deepEqual(columns.slice(0, 2), ['curriculum_version_id', 'grade'])
  })
})
