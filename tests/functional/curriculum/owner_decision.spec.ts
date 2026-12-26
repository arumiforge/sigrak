import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import ace from '@adonisjs/core/services/ace'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { withOwnerConnection } from '#tenancy/owner_connection'
import { createStaff } from '#tests/helpers'
import CurriculumVersion from '../../../app/curriculum/models/curriculum_version.js'
import { PolicyProfileResolver } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { rollback } from '../../../app/curriculum/console/review.js'
import {
  OWNER_DECISION_NOTE,
  OWNER_DECISION_VERSIONS,
  publishImportedVersions as publishAsCaller,
} from '../../../app/curriculum/console/owner_decision.js'

/** As the database owner, like the command and the seeders. */
const publishImportedVersions = () => withOwnerConnection(publishAsCaller)

/**
 * D-482: the seven imported curriculum versions are signed off and
 * published on the owner's decision by `curriculum:publish-imported`;
 * it runs again without changes, and a rolled-back version stays in
 * draft until a new sign-off. The seven versions are seeded as rows
 * with a source file each (the full import is tested elsewhere).
 */
async function seedImportedVersions() {
  const now = new Date()
  await db.table('curriculum_versions').insert(
    OWNER_DECISION_VERSIONS.map((code) => ({
      code,
      kind: code.startsWith('CP-') ? 'cp' : code.startsWith('SIGRAK-') ? 'topics' : 'structure',
      name: code,
      status: 'draft',
      meta: JSON.stringify({ files: { [`${code}.json`]: { sha256: `sha-${code}` } } }),
      created_at: now,
      updated_at: now,
    }))
  )
}

test.group('Curriculum | owner decision D-482', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => PolicyProfileResolver.clearCache())

  test('publishes the seven imported versions once; a rollback stays draft', async ({
    assert,
    cleanup,
  }) => {
    // Nothing imported yet: every version is reported missing.
    const empty = await publishImportedVersions()
    assert.deepEqual(new Set(empty.map((row) => row.outcome)), new Set(['missing']))

    await seedImportedVersions()
    const before = await CurriculumVersion.query().orderBy('id')
    assert.deepEqual(
      before.map((version) => version.code),
      [...OWNER_DECISION_VERSIONS]
    )
    assert.isTrue(before.every((version) => version.status === 'draft'))

    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    const command = await ace.exec('curriculum:publish-imported', [])
    command.assertSucceeded()

    const after = await CurriculumVersion.query().orderBy('id')
    for (const version of after) {
      assert.equal(version.status, 'active', version.code)
      assert.isNull(version.signedOffById)
      assert.isNull(version.publishedById)
      assert.equal(version.signOffNote, OWNER_DECISION_NOTE)
      assert.isNotNull(version.signedOffFingerprint)
      assert.isNotNull(version.publishedAt)
    }
    const logs = await db
      .from('staff_activity_logs')
      .where('subject_type', 'curriculum_version')
      .orderBy('id')
    assert.lengthOf(logs, 14)
    assert.isTrue(logs.every((row) => row.staff_user_id === null))
    assert.deepEqual(
      [...new Set(logs.map((row) => row.action))],
      ['curriculum.signoff', 'curriculum.publish']
    )
    assert.equal(logs[0].changes.decision, 'D-482')

    // Idempotent.
    const again = await publishImportedVersions()
    assert.isTrue(again.every((row) => row.outcome === 'already_published'))

    // A rolled-back version goes back to draft and is not published again.
    const curator = await createStaff(['curriculum'])
    const target = after.find((version) => version.code === 'SIGRAK-MI-2026-R1')!
    await rollback(curator, target.id)
    const third = await publishImportedVersions()
    assert.deepInclude(third, { code: 'SIGRAK-MI-2026-R1', outcome: 'rolled_back' })
    await target.refresh()
    assert.equal(target.status, 'draft')
    assert.isNull(target.signedOffAt)
  })

  test('does not take another data directory in production', async ({ assert, cleanup }) => {
    await seedImportedVersions()
    ace.ui.switchMode('raw')
    cleanup(() => {
      ace.ui.switchMode('normal')
      delete (app as { inProduction?: boolean }).inProduction
    })
    Object.defineProperty(app, 'inProduction', { value: true, configurable: true })
    const command = await ace.exec('curriculum:publish-imported', ['--root', '/tidak-ada'])
    command.assertFailed()
    const versions = await CurriculumVersion.query()
    assert.isTrue(versions.every((version) => version.status === 'draft'))
  })

  test('tells what it published when the data review cannot be synced', async ({
    assert,
    cleanup,
  }) => {
    await seedImportedVersions()
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    ace.ui.logger.flushLogs()
    const command = await ace.exec('curriculum:publish-imported', ['--root', '/tidak-ada'])
    command.assertFailed()
    const output = ace.ui.logger
      .getLogs()
      .map(({ message }) => message)
      .join('\n')
    for (const code of OWNER_DECISION_VERSIONS) assert.include(output, `${code}: published`)
    assert.include(output, 'Data review not synced')
    const versions = await CurriculumVersion.query()
    assert.isTrue(versions.every((version) => version.status === 'active'))
  })
})
