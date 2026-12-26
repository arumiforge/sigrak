import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import ace from '@adonisjs/core/services/ace'
import db from '@adonisjs/lucid/services/db'
import { sessionCookieNames } from '#config/session'
import StaffActivityLog from '#models/staff_activity_log'
import type StaffUser from '#models/staff_user'
import { loadStaffAccess } from '#staff/access'
import { attentionFor } from '#staff/console_home'
import { powerMatrix } from '#staff/power_matrix'
import { withOwnerConnection } from '#tenancy/owner_connection'
import { createSchool, createStaff, visit } from '#tests/helpers'
import { inertiaPage, postForm, signIn, type Session } from '#tests/accounts'
import { importCurriculum } from '../../../app/curriculum/import/curriculum_importer.js'
import type { Portion } from '../../../app/curriculum/data_review/portion.js'
import CurriculumVersion from '../../../app/curriculum/models/curriculum_version.js'
import { PolicyProfileResolver } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { SubjectsForGrade } from '../../../app/curriculum/subjects_for_grade.js'
import { compareVersions } from '../../../app/curriculum/console/compare.js'
import { impactOf } from '../../../app/curriculum/console/impact.js'
import {
  changedSinceSignOff,
  CurriculumReviewRefusedException,
  fingerprintOf,
  publish,
  recordImport as recordImportAsCaller,
  rollback,
  withdrawSignOff,
} from '../../../app/curriculum/console/review.js'
import { changeFiles, createPortion } from './data_review_fixtures.js'
import { profileFile, ruleSet, tempDir, topicFile, writeJson } from './fixtures.js'

/**
 * Curriculum console (R2-08, D-317, D-703): publishing on approved
 * portions and rollback with the resolver following, sign-offs from
 * before the data review, the comparison of two fixture versions, the
 * impact report, and the console pages with their abilities. Numbers in
 * test names refer to docs/drafts/data-validation-flow.md §18.
 */

/** As the database owner, like the command. */
const recordImport = (...input: Parameters<typeof recordImportAsCaller>) =>
  withOwnerConnection(() => recordImportAsCaller(...input))

const subjectsFile = 'docs/data/curriculum/subjects.json'
const cpGeneralFile = 'docs/data/curriculum/cp-umum-sd-bskap-046-2025.json'
const CP = 'CP-UMUM-SD-BSKAP-046-2025'
const OLD = 'SIGRAK-UJI-2026-R1'
const NEW = 'SIGRAK-UJI-2027-R1'

/**
 * Two topic versions of one line (NEW supersedes OLD, from 2027/2028)
 * in a temporary profile folder. NEW differs from OLD in five ways:
 * topic 01 has a new title, topic 03 is gone, topic 04 is new, TP02 of
 * topic 02 has new text, and the semester 1 target grows by 2 JP.
 */
async function twoVersions() {
  await importCurriculum({ files: [subjectsFile, cpGeneralFile] })
  const directory = await tempDir('console')
  const profiles = await tempDir('console-profiles')
  await writeJson(
    profiles,
    'sd.json',
    profileFile('sd', [
      {
        code: 'PROFIL-UJI',
        appliesFrom: '2025/2026',
        ruleSets: {
          tp_atp_defaults: [
            ruleSet(OLD, '2025/2026'),
            ruleSet(NEW, '2027/2028', { supersedes: OLD }),
          ],
        },
      },
    ])
  )
  const old = await writeJson(directory, 'old.json', topicFile(OLD))

  const data = topicFile(NEW)
  const topics = data.subjects[0].topics
  topics[0].title = 'Judul baru'
  topics[1].learning_objectives[1].text = 'Tujuan kedua yang diperbaiki.'
  const added = { ...topics[2], code: `${NEW}-PP-K1-04`, title: 'Topik baru' }
  added.learning_objectives = added.learning_objectives.map((tp, index) => ({
    ...tp,
    code: `${NEW}-PP-K1-04-TP0${index + 1}`,
  }))
  added.focus_items = added.focus_items.map((item, index) => ({
    ...item,
    code: `${NEW}-PP-K1-04-FM0${index + 1}`,
    objective_codes: [`${NEW}-PP-K1-04-TP0${index + 1}`],
  }))
  topics.splice(2, 1, added)
  data.subjects[0].allocations[0].s1_jp = 10
  const next = await writeJson(directory, 'new.json', data)

  const result = await importCurriculum({ files: [old, next], profilesDirectory: profiles })
  if (result.failed) throw new Error(result.failed.error)
  return {
    old: await CurriculumVersion.findByOrFail('code', OLD),
    next: await CurriculumVersion.findByOrFail('code', NEW),
    newFile: next,
    newData: data,
    profiles,
  }
}

async function reload(version: CurriculumVersion) {
  return CurriculumVersion.findOrFail(version.id)
}

/** A version as a validator signed it off before the data review replaced that step. */
async function signedOffBefore(version: CurriculumVersion, by: StaffUser, note: string | null) {
  const fresh = await reload(version)
  await db
    .from('curriculum_versions')
    .where('id', version.id)
    .update({
      status: 'signed_off',
      signed_off_by_id: by.id,
      signed_off_at: new Date(),
      sign_off_note: note,
      signed_off_fingerprint: fingerprintOf(fresh.meta),
    })
}

const portionRow = (key: string) =>
  db.connection('owner').from('data_review_units').where('key', key).firstOrFail()

async function statusOf(version: CurriculumVersion) {
  const fresh = await reload(version)
  return fresh.status
}

async function importersOf(version: CurriculumVersion) {
  const fresh = await reload(version)
  return fresh.importedByIds
}

async function refusal(work: () => Promise<unknown>) {
  try {
    await work()
  } catch (error) {
    if (error instanceof CurriculumReviewRefusedException) return error.reason
    throw error
  }
  return null
}

async function actionsOf(version: CurriculumVersion) {
  const logs = await StaffActivityLog.query()
    .where('subject_type', 'curriculum_version')
    .where('subject_id', String(version.id))
    .orderBy('id', 'asc')
  return logs.map((log) => log.action)
}

test.group('Curriculum console | publish, rollback, old sign-offs', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => PolicyProfileResolver.clearCache())

  test('records an importer once, and an old sign-off can be withdrawn (37)', async ({
    assert,
  }) => {
    const { next } = await twoVersions()
    const preparer = await createStaff(['validator'])
    const other = await createStaff(['validator'])

    await recordImport(preparer, NEW, { file: 'new.json', changes: 10 })
    await recordImport(preparer, NEW, { file: 'new.json', changes: 2 })
    assert.deepEqual(await importersOf(next), [preparer.id])

    // Only a signed-off version has a sign-off to withdraw.
    assert.equal(await refusal(() => withdrawSignOff(other, next.id)), 'not_signed_off')
    await signedOffBefore(next, other, 'Topik kelas 1 sudah diperiksa.')

    // Withdrawing returns the version to draft and clears the record.
    const withdrawn = await withdrawSignOff(other, next.id)
    assert.equal(withdrawn.status, 'draft')
    assert.isNull(withdrawn.signedOffById)
    assert.isNull(withdrawn.signedOffAt)
    assert.isNull(withdrawn.signOffNote)
    assert.isNull(withdrawn.signedOffFingerprint)
    assert.deepEqual(await actionsOf(next), [
      'curriculum.import',
      'curriculum.import',
      'curriculum.signoff_withdraw',
    ])
  }).timeout(60_000)

  test('curriculum:import --by records the importer and refuses an unknown email', async ({
    assert,
    cleanup,
  }) => {
    // Keep the command's report out of the test output.
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    const { next, newFile, newData } = await twoVersions()
    const content = await createStaff(['content'])

    const unknown = await ace.exec('curriculum:import', [newFile, '--by', 'tidak-ada@uji.test'])
    assert.equal(unknown.exitCode, 1)

    // Nothing changed in the file: nobody is recorded.
    const unchanged = await ace.exec('curriculum:import', [newFile, '--by', content.email])
    assert.equal(unchanged.exitCode, 0)
    assert.deepEqual(await importersOf(next), [])

    // They approved a portion of the version before; this import does not change it (D-706).
    const portion = await createPortion(NEW, 'PP', {
      owner_approved_at: null,
      validator_approved_at: new Date(),
    })
    const { id, fingerprint } = await portionRow(portion)
    await db
      .connection('owner')
      .table('data_reviews')
      .insert({
        unit_id: id,
        round: 1,
        fingerprint,
        party: 'validator',
        verdict: 'approved',
        source: 'console',
        staff_user_id: content.id,
        decided_on: '2026-12-01',
        checklist: JSON.stringify({ version: 1, items: {} }),
        created_at: new Date(),
      })

    newData.subjects[0].topics[0].title = 'Judul dari penyusun'
    ace.ui.logger.flushLogs()
    await writeJson(newFile.replace(/new\.json$/, ''), 'new.json', newData)
    const command = await ace.exec('curriculum:import', [newFile, '--by', content.email])
    assert.equal(command.exitCode, 0)
    assert.deepEqual(await importersOf(next), [content.id])
    assert.deepEqual(await actionsOf(next), ['curriculum.import'])
    const kept = await portionRow(portion)
    assert.isNotNull(kept.validator_approved_at)
    assert.deepEqual(kept.prepared_by_ids, [])
    const output = ace.ui.logger.getLogs().map(({ message }) => message)
    // The file is not one of docs/data, so no portion shows what it wrote.
    assert.isTrue(
      output.some((line) => /not one of the data files/.test(line) && line.includes(newFile)),
      output.join('\n')
    )
  }).timeout(60_000)

  test('publish needs an approved portion and a published predecessor (33)', async ({ assert }) => {
    const { old, next } = await twoVersions()
    const curator = await createStaff(['curriculum'])

    assert.equal(await refusal(() => publish(curator, next.id)), 'predecessor_unpublished')
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')

    // Waiting, stopped and missing portions do not count.
    const now = new Date()
    await createPortion(OLD, 'PP', { owner_approved_at: null })
    await createPortion(OLD, 'MTK', { stopped_at: now, stopped_by_id: 1, stop_reason: 'Uji' })
    await createPortion(OLD, 'BIN', { missing_since: now })
    await createPortion(NEW, 'PP')
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')
    assert.equal(await statusOf(old), 'draft')
    assert.deepEqual(await actionsOf(old), [])

    // Tim Validasi's approval counts like Pemilik's; the missing portion is not in the total.
    await createPortion(OLD, 'IPAS', { owner_approved_at: null, validator_approved_at: now })
    const published = await publish(curator, old.id)
    assert.equal(published.status, 'active')
    assert.equal(published.publishedById, curator.id)
    assert.isNotNull(published.publishedAt)
    const stored = await reload(old)
    assert.isNull(stored.signedOffById)
    assert.isNotNull(stored.signedOffAt)
    assert.equal(stored.signOffNote, 'Disetujui 1 dari 3 bagian saat diterbitkan.')
    assert.equal(stored.signedOffFingerprint, fingerprintOf(stored.meta))
    assert.equal(await refusal(() => publish(curator, old.id)), 'not_draft')

    await publish(curator, next.id)
    // The predecessor stays active for the school years before NEW starts.
    assert.equal(await statusOf(old), 'active')
    assert.deepEqual(await actionsOf(next), ['curriculum.publish'])
    const log = await StaffActivityLog.query().where('subject_id', String(old.id)).firstOrFail()
    assert.equal(log.staffUserId, curator.id)
    assert.deepInclude(log.changes, { code: OLD, portions: { approved: 1, total: 3 } })
  }).timeout(60_000)

  test('a CP version is published on a portion that uses it (34)', async ({ assert }) => {
    await twoVersions()
    const curator = await createStaff(['curriculum'])
    const cp = await CurriculumVersion.findByOrFail('code', CP)

    await createPortion(NEW, 'MTK')
    assert.equal(await refusal(() => publish(curator, cp.id)), 'nothing_approved')
    await createPortion(NEW, 'PP', { version_codes: [CP, NEW] })
    const published = await publish(curator, cp.id)
    assert.equal(published.status, 'active')
    assert.equal(published.signOffNote, 'Disetujui 1 dari 1 bagian saat diterbitkan.')
  }).timeout(60_000)

  test('a version without imported data is not published', async ({ assert }) => {
    const { old } = await twoVersions()
    const curator = await createStaff(['curriculum'])
    await createPortion(OLD, 'PP')
    await db.from('curriculum_versions').where('id', old.id).update({ meta: '{}' })
    assert.equal(await refusal(() => publish(curator, old.id)), 'no_data')
  }).timeout(60_000)

  test('a version with JP is published only when every portion is approved (D-705)', async ({
    assert,
  }) => {
    const { old } = await twoVersions()
    const curator = await createStaff(['curriculum'])
    await loadStaffAccess(curator)
    await db.from('curriculum_versions').where('id', old.id).update({ kind: 'structure' })
    const publishable = async () => {
      const items = await attentionFor(curator)
      return items.find(({ key }) => key === 'curriculum_publish')?.count
    }
    const units = () => db.connection('owner').from('data_review_units')
    const now = new Date()
    await createPortion(OLD, 'BIN', { missing_since: now })
    const waiting = await createPortion(OLD, 'PP', { owner_approved_at: null })
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')
    await createPortion(OLD, 'MTK')
    assert.equal(await refusal(() => publish(curator, old.id)), 'jp_not_fully_approved')
    assert.equal(await publishable(), 0)
    const stop = { stopped_at: now, stopped_by_id: 1, stop_reason: 'Uji' }
    await units()
      .where('key', waiting)
      .update({ validator_approved_at: now, ...stop })
    assert.equal(await refusal(() => publish(curator, old.id)), 'jp_not_fully_approved')
    await units()
      .where('key', waiting)
      .update({ stopped_at: null, stopped_by_id: null, stop_reason: null })
    assert.equal(await publishable(), 1)
    // Approved for other content than the files hold now, and a portion the sync did not add yet.
    let known: Portion
    await changeFiles((portions) => {
      known = portions.get(waiting)!
      portions.set(waiting, { ...known, fingerprint: 'b'.repeat(64) })
    })
    assert.equal(await publishable(), 0)
    assert.equal(await refusal(() => publish(curator, old.id)), 'out_of_sync')
    await changeFiles((portions) => {
      portions.set(waiting, known)
      portions.set('baru', { ...known, key: 'baru' })
    })
    assert.equal(await publishable(), 0)
    assert.equal(await refusal(() => publish(curator, old.id)), 'out_of_sync')
    await changeFiles((portions) => portions.delete('baru'))
    assert.equal(await publishable(), 1)
    const published = await publish(curator, old.id)
    assert.equal(published.signOffNote, 'Disetujui 2 dari 2 bagian saat diterbitkan.')
  }).timeout(60_000)

  test('publishing makes a rejection urgent when the portion comes into use (§7.3)', async ({
    assert,
  }) => {
    const { old } = await twoVersions()
    const curator = await createStaff(['curriculum'])
    const validator = await createStaff(['validator'])
    const cp = await CurriculumVersion.findByOrFail('code', CP)
    const codes = { version_codes: [CP, OLD] }
    const rejected = await createPortion(OLD, 'PP', codes)
    const accepted = await createPortion(OLD, 'MTK', codes)
    const unusable = await createPortion(OLD, 'BIN', { ...codes, owner_approved_at: null })
    for (const key of [rejected, accepted, unusable]) {
      const { id, fingerprint } = await portionRow(key)
      const verdict = key === accepted ? 'changes_requested' : 'rejected'
      await db.connection('owner').table('data_reviews').insert({
        unit_id: id,
        round: 1,
        fingerprint,
        party: 'validator',
        verdict,
        source: 'console',
        staff_user_id: validator.id,
        decided_on: '2026-12-01',
        created_at: new Date(),
      })
    }
    const open = async () => {
      const rows = await db
        .connection('owner')
        .from('data_review_units')
        .where('rejection_open', true)
      return rows.map(({ key }) => key)
    }
    // Not in use before its topics are published too.
    await publish(curator, cp.id)
    assert.deepEqual(await open(), [])
    await publish(curator, old.id)
    assert.deepEqual(await open(), [rejected])
  }).timeout(60_000)

  test('an old sign-off is published by the new rule and keeps its record (37)', async ({
    assert,
  }) => {
    const { old } = await twoVersions()
    const validator = await createStaff(['validator'])
    const curator = await createStaff(['curriculum'])
    await signedOffBefore(old, validator, 'Sudah diperiksa.')
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')
    await createPortion(OLD, 'PP')
    const published = await publish(curator, old.id)
    assert.equal(published.status, 'active')
    assert.equal(published.signedOffById, validator.id)
    assert.equal(published.signOffNote, 'Sudah diperiksa.')
  }).timeout(60_000)

  test('an old sign-off by an importer is not kept (37, D-339)', async ({ assert }) => {
    const { old } = await twoVersions()
    const validator = await createStaff(['validator'])
    const curator = await createStaff(['curriculum'])
    await signedOffBefore(old, validator, 'Sudah diperiksa.')
    await recordImport(validator, OLD, { file: 'old.json', changes: 1 })
    await createPortion(OLD, 'PP')
    const published = await publish(curator, old.id)
    assert.isNull(published.signedOffById)
    assert.equal(published.signOffNote, 'Disetujui 1 dari 1 bagian saat diterbitkan.')
  }).timeout(60_000)

  test('an old sign-off of other content is not kept (37)', async ({ assert }) => {
    const { old, newFile, profiles } = await twoVersions()
    const validator = await createStaff(['validator'])
    const curator = await createStaff(['curriculum'])
    await signedOffBefore(old, validator, 'Sudah diperiksa.')
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')

    // Other content after the sign-off does not block: the portions carry the fingerprint.
    const oldFile = await writeJson(newFile.replace(/new\.json$/, ''), 'old.json', {
      ...topicFile(OLD),
      scope: 'Data uji yang diperbaiki',
    })
    const { failed } = await importCurriculum({ files: [oldFile], profilesDirectory: profiles })
    assert.isNotOk(failed)
    await createPortion(OLD, 'PP')
    const published = await publish(curator, old.id)
    assert.equal(published.status, 'active')
    assert.isNull(published.signedOffById)
    assert.equal(published.signOffNote, 'Disetujui 1 dari 1 bagian saat diterbitkan.')
    assert.isFalse(changedSinceSignOff(published))
  }).timeout(60_000)

  test('rollback starts a new round for the portions of the version (36)', async ({ assert }) => {
    const { old } = await twoVersions()
    const curator = await createStaff(['curriculum'])
    const now = new Date()
    const own = await createPortion(OLD, 'PP', { validator_approved_at: now })
    const shared = await createPortion('SIGRAK-LAIN', 'MTK', {
      version_codes: [OLD, 'SIGRAK-LAIN'],
    })
    const other = await createPortion(NEW, 'PP')
    await publish(curator, old.id)
    await rollback(curator, old.id)

    assert.equal(await statusOf(old), 'draft')
    for (const key of [own, shared]) {
      const row = await portionRow(key)
      assert.equal(row.round, 2, key)
      assert.isNull(row.owner_approved_at)
      assert.isNull(row.validator_approved_at)
      assert.isFalse(row.usable)
    }
    const untouched = await portionRow(other)
    assert.equal(untouched.round, 1)
    assert.isTrue(untouched.usable)
    const log = await StaffActivityLog.query().where('action', 'curriculum.rollback').firstOrFail()
    assert.deepInclude(log.changes, { reopened_portions: 2 })
    assert.equal(await refusal(() => publish(curator, old.id)), 'nothing_approved')
  }).timeout(60_000)

  test('the resolver follows publication and rollback', async ({ assert }) => {
    const { old, next, profiles } = await twoVersions()
    const resolver = new PolicyProfileResolver({ profilesDirectory: profiles })
    const pick = async (schoolYear: string) => {
      const policy = await resolver.resolve({ schoolYear, level: 'sd' })
      const ruleSets = policy.ruleSets
      return ruleSets.tp_atp_defaults.map((entry) => entry.code)
    }
    const curator = await createStaff(['curriculum'])

    // Nothing published yet: the line works as before R2-08.
    assert.deepEqual(await pick('2027/2028'), [NEW])

    await createPortion(OLD, 'PP')
    await publish(curator, old.id)
    // The line has a published version: the unpublished draft waits.
    assert.deepEqual(await pick('2027/2028'), [OLD])

    await createPortion(NEW, 'PP')
    await publish(curator, next.id)
    assert.deepEqual(await pick('2026/2027'), [OLD])
    assert.deepEqual(await pick('2027/2028'), [NEW])

    // A retired predecessor comes back on rollback.
    await db.from('curriculum_versions').where('id', old.id).update({ status: 'retired' })
    PolicyProfileResolver.clearCache()
    assert.deepEqual(await pick('2026/2027'), [NEW])

    const { version, restored } = await rollback(curator, next.id)
    assert.equal(version.status, 'draft')
    assert.isNull(version.signedOffById)
    assert.isNull(version.signedOffFingerprint)
    assert.isNull(version.publishedAt)
    assert.equal(restored?.code, OLD)
    assert.equal(await statusOf(old), 'active')
    assert.deepEqual(await pick('2027/2028'), [OLD])
    assert.equal(await refusal(() => rollback(curator, next.id)), 'not_active')

    const log = await StaffActivityLog.query().where('action', 'curriculum.rollback').firstOrFail()
    assert.equal(log.staffUserId, curator.id)
    assert.deepInclude(log.changes, { code: NEW, restored: OLD, published_by: curator.id })
  }).timeout(60_000)

  test('the subjects of a grade are cached until a publish or rollback (R2-13)', async ({
    assert,
  }) => {
    const { old, next, profiles } = await twoVersions()
    const subjectsForGrade = new SubjectsForGrade(
      new PolicyProfileResolver({ profilesDirectory: profiles })
    )
    const input = { level: 'sd', grade: 1, schoolYear: '2027/2028' }
    const nameOfPp = async () => {
      const { subjects } = await subjectsForGrade.forLevel(input)
      return subjects.find((subject) => subject.code === 'PP')?.name
    }
    const rename = (name: string) => db.from('subjects').where('code', 'PP').update({ name })
    const curator = await createStaff(['curriculum'])

    const first = await subjectsForGrade.forLevel(input)
    assert.equal(await nameOfPp(), 'Pendidikan Pancasila')
    // The same list from the process cache, frozen because callers share it.
    const again = await subjectsForGrade.forLevel(input)
    assert.strictEqual(again.subjects, first.subjects)
    assert.isTrue(Object.isFrozen(first.subjects[0]))

    // A data change outside the console waits for the cache (at most 10 minutes) ...
    await rename('Pancasila A')
    assert.equal(await nameOfPp(), 'Pendidikan Pancasila')

    // ... a publish in this process clears it at once.
    await createPortion(OLD, 'PP')
    await publish(curator, old.id)
    assert.equal(await nameOfPp(), 'Pancasila A')

    await rename('Pancasila B')
    await createPortion(NEW, 'PP')
    await publish(curator, next.id)
    assert.equal(await nameOfPp(), 'Pancasila B')

    // So does a rollback.
    await rename('Pancasila C')
    assert.equal(await nameOfPp(), 'Pancasila B')
    await rollback(curator, next.id)
    assert.equal(await nameOfPp(), 'Pancasila C')
  }).timeout(60_000)

  test('compares two fixture versions per subject and grade', async ({ assert }) => {
    const { old, next } = await twoVersions()
    const comparison = await compareVersions(old, next, 'PP')

    assert.deepEqual(comparison.summary.topic, { added: 1, removed: 1, changed: 1 })
    assert.deepEqual(comparison.summary.objective, { added: 2, removed: 2, changed: 1 })
    assert.deepEqual(comparison.summary.allocation, { added: 0, removed: 0, changed: 1 })
    assert.deepEqual(comparison.summary.outcome, { added: 0, removed: 0, changed: 0 })

    assert.lengthOf(comparison.subjects, 1)
    assert.deepInclude(comparison.subjects[0], {
      code: 'PP',
      name: 'Pendidikan Pancasila',
      added: 3,
      removed: 3,
      changed: 3,
      jpBefore: 16,
      jpAfter: 18,
    })

    assert.lengthOf(comparison.groups, 1)
    const [grade1] = comparison.groups
    assert.equal(grade1.grade, 1)
    assert.deepEqual(grade1.jp, { before: 16, after: 18 })
    assert.deepEqual(grade1.topicJp, { before: 16, after: 16 })
    const topics = grade1.changes.filter((change) => change.area === 'topic')
    assert.deepEqual(
      topics.map((change) => [change.kind, change.key]),
      [
        ['added', 'PP-K1-04'],
        ['changed', 'PP-K1-01'],
        ['removed', 'PP-K1-03'],
      ]
    )
    assert.deepEqual(topics[1].fields, [
      { field: 'title', before: 'Topik 01', after: 'Judul baru' },
    ])
    const tp = grade1.changes.find(
      (change) => change.area === 'objective' && change.kind === 'changed'
    )!
    assert.equal(tp.key, 'PP-K1-02-TP02')
    assert.deepEqual(tp.fields, [
      { field: 'text', before: 'Tujuan kedua.', after: 'Tujuan kedua yang diperbaiki.' },
    ])
    const allocation = grade1.changes.find((change) => change.area === 'allocation')!
    assert.equal(allocation.label, 'intracurricular')
    assert.deepInclude(allocation.fields, { field: 's1_jp', before: 8, after: 10 })

    // A version compared with itself has no changes.
    const same = await compareVersions(next, next, null)
    assert.deepEqual(same.summary.topic, { added: 0, removed: 0, changed: 0 })
    assert.lengthOf(same.groups, 0)
  }).timeout(60_000)

  test('the impact report counts schools by level and region, within scope', async ({ assert }) => {
    const { next, profiles } = await twoVersions()
    await createSchool('SD Uji 1')
    await createSchool('SD Uji 2')
    const resolver = new PolicyProfileResolver({ profilesDirectory: profiles })

    const impact = await impactOf(next, { all: true }, resolver)
    assert.lengthOf(impact.rows, 1)
    assert.deepInclude(impact.rows[0], {
      level: 'sd',
      regionName: 'Uji',
      provinceName: 'Jawa Tengah',
      schools: 2,
      listed: true,
      currentCode: OLD,
    })
    assert.deepEqual(impact.totals, [{ level: 'sd', listed: 2, other: 0 }])

    const none = await impactOf(next, { all: false, areas: [] }, resolver)
    assert.lengthOf(none.rows, 0)
  }).timeout(60_000)
})

/* ----------------------------------------------------------------------
 * Console pages
 * -------------------------------------------------------------------- */

function get(client: Parameters<typeof visit>[0], session: Session, path: string) {
  return visit(client, 'admin', path, {
    name: sessionCookieNames.admin,
    sessionId: session.sessionId,
  })
}

async function statusAt(client: Parameters<typeof visit>[0], session: Session, path: string) {
  const response = await get(client, session, path)
  return response.status()
}

async function propsAt(client: Parameters<typeof visit>[0], session: Session, path: string) {
  const page = await inertiaPage(client, session, path)
  return page.inertiaProps
}

test.group('Curriculum console | pages and abilities', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => PolicyProfileResolver.clearCache())

  test('every curriculum role sees the pages; others get 403', async ({ client, assert }) => {
    const { next, old } = await twoVersions()
    for (const role of ['validator', 'content', 'curriculum', 'researcher', 'admin'] as const) {
      const staff = await createStaff([role])
      const session = await signIn(client, 'admin', staff.email)
      for (const path of [
        '/kurikulum',
        `/kurikulum/${next.id}`,
        `/kurikulum/${next.id}/bandingkan`,
        `/kurikulum/${next.id}/dampak`,
      ]) {
        assert.equal(await statusAt(client, session, path), 200, `${role} ${path}`)
      }
    }
    const support = await createStaff(['support'])
    const session = await signIn(client, 'admin', support.email)
    assert.equal(await statusAt(client, session, '/kurikulum'), 403)
    assert.equal(await statusAt(client, session, `/kurikulum/${old.id}`), 403)
  }).timeout(120_000)

  test('the pages show versions, the comparison and what the staff member may do', async ({
    client,
    assert,
  }) => {
    const { next, old } = await twoVersions()
    const preparer = await createStaff(['validator'])
    await recordImport(preparer, NEW, { file: 'new.json', changes: 10 })
    const session = await signIn(client, 'admin', preparer.email)

    const list = await propsAt(client, session, '/kurikulum')
    const codes = (list.versions as { code: string }[]).map((version) => version.code)
    assert.includeMembers(codes, [OLD, NEW, 'CP-UMUM-SD-BSKAP-046-2025'])

    const own = await propsAt(client, session, `/kurikulum/${next.id}`)
    assert.deepInclude(own.can, { signOff: false, publish: false, blocked: ['own_import'] })
    assert.deepEqual(own.version.importedBy, ['Staf Uji'])
    assert.deepEqual(own.predecessor.code, OLD)
    const other = await propsAt(client, session, `/kurikulum/${old.id}`)
    assert.deepInclude(other.can, {
      signOff: false,
      withdraw: false,
      publish: false,
      rollback: false,
      blocked: [],
    })

    const compare = await propsAt(client, session, `/kurikulum/${next.id}/bandingkan`)
    assert.equal(compare.base.code, OLD)
    assert.equal(compare.subject, 'PP')
    assert.deepEqual(compare.comparison.summary.topic, { added: 1, removed: 1, changed: 1 })
  }).timeout(120_000)

  test('the page offers publishing by the new rule, and explains a blocked one', async ({
    client,
    assert,
  }) => {
    const { next, old } = await twoVersions()
    const curator = await createStaff(['curriculum'])
    const session = await signIn(client, 'admin', curator.email)
    const canOf = async (version: CurriculumVersion) => {
      const props = await propsAt(client, session, `/kurikulum/${version.id}`)
      return props.can
    }
    const nothing = { signOff: false, withdraw: false, publish: false, rollback: false }

    assert.deepEqual(await canOf(old), { ...nothing, blocked: [] })
    const portion = await createPortion(OLD, 'PP')
    await createPortion(NEW, 'PP')
    assert.deepEqual(await canOf(old), { ...nothing, publish: true, blocked: [] })
    let approved: Portion
    await changeFiles((portions) => {
      approved = portions.get(portion)!
      portions.set(portion, { ...approved, fingerprint: 'b'.repeat(64) })
    })
    assert.deepEqual(await canOf(old), { ...nothing, blocked: [] })
    await changeFiles((portions) => portions.set(portion, approved))
    assert.deepEqual(await canOf(next), { ...nothing, blocked: ['predecessor_unpublished'] })

    await publish(curator, old.id)
    assert.deepEqual(await canOf(old), { ...nothing, rollback: true, blocked: [] })
    assert.deepEqual(await canOf(next), { ...nothing, publish: true, blocked: [] })
    const page = await propsAt(client, session, `/kurikulum/${old.id}`)
    assert.deepInclude(page.version.signOff, {
      by: null,
      note: 'Disetujui 1 dari 1 bagian saat diterbitkan.',
    })

    const validator = await createStaff(['validator'])
    await signedOffBefore(next, validator, null)
    const validatorSession = await signIn(client, 'admin', validator.email)
    const signed = await propsAt(client, validatorSession, `/kurikulum/${next.id}`)
    assert.deepEqual(signed.can, { ...nothing, withdraw: true, blocked: [] })
  }).timeout(120_000)

  test('own-import note and refused sign-off also for a role the matrix grants it (D-339, D-578)', async ({
    client,
    assert,
  }) => {
    const { next } = await twoVersions()
    await db.connection('owner').from('role_powers').delete()
    await db
      .connection('owner')
      .table('role_powers')
      .multiInsert(
        ['curriculum.view', 'curriculum.signoff'].map((ability) => ({
          role: 'support',
          ability,
          granted: true,
          created_at: new Date(),
          updated_at: new Date(),
        }))
      )
    try {
      await powerMatrix.reload()
      const preparer = await createStaff(['support'])
      await recordImport(preparer, NEW, { file: 'new.json', changes: 3 })
      const session = await signIn(client, 'admin', preparer.email)
      const page = `/kurikulum/${next.id}`
      const own = await propsAt(client, session, page)
      assert.deepInclude(own.can, { signOff: false, blocked: ['own_import'] })
      const { response } = await postForm(client, session, `${page}/sahkan`, {}, page)
      assert.equal(response.status(), 302)
      assert.equal(await statusOf(next), 'draft')
    } finally {
      powerMatrix.reset()
    }
  }).timeout(120_000)

  test('sign-off is refused and publish works over HTTP, each with its own ability (35)', async ({
    client,
    assert,
  }) => {
    const { old } = await twoVersions()
    const validator = await createStaff(['validator'])
    const curator = await createStaff(['curriculum'])
    const content = await createStaff(['content'])
    const page = `/kurikulum/${old.id}`

    // Kurator kurikulum and Penyusun konten cannot sign off; a validator cannot publish.
    for (const staff of [curator, content]) {
      const session = await signIn(client, 'admin', staff.email)
      const { response } = await postForm(client, session, `${page}/sahkan`, {}, page)
      assert.equal(response.status(), 403)
    }
    const validatorSession = await signIn(client, 'admin', validator.email)
    await createPortion(OLD, 'PP')
    const refused = await postForm(
      client,
      validatorSession,
      `${page}/sahkan`,
      { note: 'Sudah diperiksa.' },
      page
    )
    assert.equal(refused.response.status(), 302)
    assert.equal(refused.response.header('location'), page)
    const shown = await inertiaPage(client, refused.session, page)
    assert.include(
      JSON.stringify(shown.inertiaProps),
      'Pengesahan sekarang dilakukan per mata pelajaran dan fase di Tinjauan data.'
    )
    const unchanged = await reload(old)
    assert.equal(unchanged.status, 'draft')
    assert.isNull(unchanged.signedOffAt)
    assert.deepEqual(await actionsOf(old), [])
    const denied = await postForm(client, refused.session, `${page}/terbitkan`, {}, page)
    assert.equal(denied.response.status(), 403)

    const curatorSession = await signIn(client, 'admin', curator.email)
    const published = await postForm(client, curatorSession, `${page}/terbitkan`, {}, page)
    assert.equal(published.response.status(), 302)
    assert.equal(await statusOf(old), 'active')

    // A refused change returns to the page with the reason and changes nothing.
    const again = await postForm(client, published.session, `${page}/terbitkan`, {}, page)
    assert.equal(again.response.status(), 302)
    assert.equal(await statusOf(old), 'active')

    const back = await postForm(client, again.session, `${page}/kembalikan`, {}, page)
    assert.equal(back.response.status(), 302)
    assert.equal(await statusOf(old), 'draft')
    assert.deepEqual(await actionsOf(old), ['curriculum.publish', 'curriculum.rollback'])
  }).timeout(120_000)
})
