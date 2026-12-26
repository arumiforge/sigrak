import { readFile, rm, unlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import type { Assert } from '@japa/assert'
import { test } from '@japa/runner'
import ace from '@adonisjs/core/services/ace'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { OWNER_CONNECTION } from '#tenancy/database_roles'
import { createStaff } from '#tests/helpers'
import CurriculumImport from '../../../commands/curriculum_import.js'
import DataReviewSync from '../../../commands/data_review_sync.js'
import DataReview from '../../../app/curriculum/models/data_review.js'
import DataReviewUnit from '../../../app/curriculum/models/data_review_unit.js'
import { publishImportedVersions } from '../../../app/curriculum/console/owner_decision.js'
import { reviewedDirectories } from '../../../app/curriculum/data_review/files.js'
import { isOwnData } from '../../../app/curriculum/data_review/people.js'
import { currentPortion, loadPortions } from '../../../app/curriculum/data_review/portions.js'
import {
  startNewRound,
  startNewRoundForVersion,
} from '../../../app/curriculum/data_review/rounds.js'
import {
  syncDataReview,
  syncSummary,
  type SyncReport,
} from '../../../app/curriculum/data_review/sync.js'
import {
  publish,
  recordImport,
  type CurriculumReviewRefusedException,
} from '../../../app/curriculum/console/review.js'
import { setGlobalSetting } from '#tests/settings'
import {
  fileUsage,
  subjectUsage,
  subjectUsages,
} from '../../../app/curriculum/data_review/usage.js'
import { PolicyProfileResolver } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { copyData, editData, readData, recordImported } from './data_review_fixtures.js'

const MTK_A = 'curriculum:SIGRAK-SD-2026-R1:MTK:A'
const FIK_A = 'curriculum:SIGRAK-MI-2026-R1:FIK:A'
const SMP_MTK = 'curriculum:SIGRAK-SMP-2026-R1:MTK:D'
const SMP_BIN = 'curriculum:SIGRAK-SMP-2026-R1:BIN:D'
const GENERAL = 'curriculum/sigrak-sd-2026-r1-umum.json'
const RELIGION = 'curriculum/sigrak-sd-2026-r1-agama.json'
const MI_TOPICS = 'curriculum/sigrak-mi-2026-r1.json'
const MI_JP = 'ALOKASI-MI-KMA-1503-2025'
const MI_JP_FILE = 'curriculum/mi-allocation-kma-1503-2025.json'
const FACET = 'taxonomy/facet-a-policy.json'

/** The app role may not read the tables, so the tests look as the owner, like the commands. */
function asOwner() {
  const previous = db.primaryConnectionName
  db.primaryConnectionName = OWNER_CONNECTION
  return () => {
    db.primaryConnectionName = previous
  }
}

/** These models read on the tenant connection; the owner connection is asked for by name. */
const owner = () => ({ client: db.connection(OWNER_CONNECTION) })
const unitOf = (key: string) => DataReviewUnit.query(owner()).where('key', key).firstOrFail()
const valueOf = async <K extends keyof DataReviewUnit>(key: string, name: K) => {
  const unit = await unitOf(key)
  return unit[name]
}
const assertSync = async (assert: Assert, root: string, expected: Partial<SyncReport>) => {
  const report = await syncDataReview({ root })
  for (const [name, value] of Object.entries(expected)) {
    assert.deepEqual(report[name as keyof SyncReport], value)
  }
}
const snapshot = async () => ({
  units: await db.from('data_review_units').orderBy('id'),
  reviews: await db.from('data_reviews').orderBy('id'),
})
const subject = (data: any, code: string) => data.subjects.find((row: any) => row.code === code)

test.group('Data review | sync', (group) => {
  let root: string
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(asOwner)
  group.each.setup(async () => {
    PolicyProfileResolver.clearCache()
    root = await copyData()
    await recordImported(root)
    return () => rm(root, { recursive: true, force: true })
  })
  group.each.timeout(30_000)

  test('cuts the files into portions, once (1, 2)', async ({ assert }) => {
    const report = await syncDataReview({ root })
    const { portions, files } = await loadPortions(root)

    const expected = new Set<string>()
    for (const { path, data } of files) {
      if (data.dataset === 'sigrak_curriculum_topics') {
        for (const row of data.subjects as any[]) {
          for (const { phase } of [...row.topics, ...row.allocations]) {
            expected.add(`curriculum:${data.version_code}:${row.code}:${phase}`)
          }
        }
      } else if (!path.startsWith('curriculum/') || path === 'curriculum/subjects.json') {
        expected.add(`file:${path}`)
      }
    }
    const units = await DataReviewUnit.query(owner())
    assert.sameMembers(
      units.map(({ key }) => key),
      [...expected]
    )
    assert.equal(report.created.length, expected.size)
    assert.isFalse(units.some(({ key }) => /tka|regions|crosswalk/.test(key)))
    assert.isTrue(units.every(({ round }) => round === 1))
    for (const portion of portions.values()) {
      assert.equal(new Set(portion.parts.map(({ key }) => key)).size, portion.parts.length)
    }

    const mtk = await unitOf(MTK_A)
    assert.equal(mtk.title, 'Matematika, SD Fase A')
    assert.deepEqual(mtk.usedByLevels, ['mi'])
    assert.sameMembers(mtk.versionCodes, [
      'SIGRAK-SD-2026-R1',
      'CP-UMUM-SD-BSKAP-046-2025',
      'STRUKTUR-SD-PERMENDIKDASMEN-13-2025',
      'ALOKASI-MI-KMA-1503-2025',
    ])
    const pai = await unitOf('curriculum:SIGRAK-SD-2026-R1:PAI:A')
    assert.deepEqual(pai.usedByLevels, [])
    // A JP row without a portion is listed, not dropped (§3.1).
    assert.isTrue(report.uncovered.some((line) => line.includes('muatan lokal')))
    assert.isFalse(report.uncovered.some((line) => line.includes('JP of')))

    const before = await snapshot()
    const again = await syncDataReview({ root })
    assert.equal(again.unchanged, expected.size)
    assert.deepEqual(await snapshot(), before)
  })

  test('starts a new round only where the content changed (3, 4)', async ({ assert }) => {
    await syncDataReview({ root })
    await editData(root, GENERAL, (data) => {
      subject(data, 'MTK').topics.find((topic: any) => topic.phase === 'A').title = 'Judul baru'
    })
    await recordImported(root)
    await assertSync(assert, root, { changed: [MTK_A] })
    assert.equal(await valueOf(MTK_A, 'round'), 2)

    await editData(root, 'curriculum/mi-allocation-kma-1503-2025.json', (data) => {
      const grade = data.grades.find((row: any) => row.grades.includes(1))
      grade.subjects.find((row: any) => row.key === 'matematika').intrakurikuler += 36
    })
    await recordImported(root)
    await assertSync(assert, root, { changed: [MTK_A] })
    assert.equal(await valueOf(MTK_A, 'round'), 3)
  })

  test("a CP entry's own fields are part of its portions", async ({ assert }) => {
    const path = 'curriculum/cp-umum-sd-bskap-046-2025.json'
    await syncDataReview({ root })
    const seni = await currentPortion('curriculum:SIGRAK-SD-2026-R1:SB:A', root)
    assert.isTrue(seni!.parts.some(({ kind }) => kind === 'cp_entry'))
    await editData(root, path, (data) => {
      data.subjects.find((entry: any) => entry.art_branch).art_branch = 'uji'
    })
    await recordImported(root)
    const report = await syncDataReview({ root })
    assert.include(report.changed, 'curriculum:SIGRAK-SD-2026-R1:SB:A')
    assert.isTrue(report.changed.every((key) => key.includes(':SB:')))
    // A field nobody knows yet counts too, for every phase of the entry.
    await editData(root, path, (data) => {
      data.subjects.find((entry: any) => entry.subject_code === 'MTK').catatan_baru = 'uji'
    })
    await recordImported(root)
    const next = await syncDataReview({ root })
    assert.sameMembers(
      next.changed,
      ['A', 'B', 'C'].map((phase) => `curriculum:SIGRAK-SD-2026-R1:MTK:${phase}`)
    )
  })

  test('lists what no portion covers of the MI and MTs allocation files (§3.1)', async ({
    assert,
  }) => {
    const { uncovered } = await loadPortions(root)
    for (const file of ['mi', 'mts']) {
      const path = `curriculum/${file}-allocation-kma-1503-2025.json`
      for (const rest of ['units', 'rules', 'grades, totals', 'notes, muatan_lokal']) {
        assert.isTrue(
          uncovered.some((line) => line.startsWith(path) && line.includes(rest)),
          `${path}: ${rest}`
        )
      }
      // Review keys and what the JP rows carry are no content nobody sees.
      assert.isFalse(
        uncovered.some((line) => /: (verification|status|task|grades)$/.test(line)),
        path
      )
    }
  })

  test('names the file-level fields nobody reviews, one line per file (§3.2)', async ({
    assert,
  }) => {
    await editData(root, GENERAL, (data) => (data.catatan_baru = 'Uji'))
    const { uncovered } = await loadPortions(root)
    assert.includeMembers(uncovered, [
      `${GENERAL}: catatan_baru, conventions, field_labels, scope`,
      'curriculum/sigrak-mi-2026-r1.json: conventions, scope',
      'curriculum/cp-umum-sd-bskap-046-2025.json: decision, linked_sets',
    ])
    // What a file says about its origin, and files with their own portion, are not listed.
    const names = uncovered.flatMap((line) => line.split(': ').at(-1)!.split(', '))
    for (const name of ['source', 'authoring', 'extraction', 'part', 'dataset'])
      assert.notInclude(names, name)
    assert.isFalse(uncovered.some((line) => line.startsWith('regulations/')))
  })

  test('ignores formatting and review keys, not a row status (5)', async ({ assert }) => {
    await syncDataReview({ root })
    await editData(root, GENERAL, (data) => {
      data.status = 'draft'
      data.authoring.review.notes = 'Lain'
      for (const row of data.subjects) row.curation.note = 'Lain'
      data.subjects = data.subjects.map((row: any) =>
        Object.fromEntries(Object.entries(row).reverse())
      )
    })
    await editData(root, 'calendar/national-holidays-2026-2027.json', (data) => {
      data.verify_by = 'Lain'
      data.review.notes = 'Lain'
    })
    await recordImported(root)
    await assertSync(assert, root, { changed: [] })

    const facet = await readData(root, FACET)
    const list = Object.keys(facet).find((key) => Array.isArray(facet[key]))!
    await editData(root, FACET, (data) => {
      data[list][0].status = 'uji'
    })
    await assertSync(assert, root, { changed: [`file:${FACET}`] })
  })

  test('waits for the import of a changed file (6)', async ({ assert }) => {
    await syncDataReview({ root })
    await editData(root, GENERAL, (data) => {
      subject(data, 'MTK').topics.find((topic: any) => topic.phase === 'A').title = 'Judul baru'
      data.subjects = data.subjects.filter((row: any) => row.code !== 'SSD')
    })
    const before = await unitOf(MTK_A)
    const report = await syncDataReview({ root })
    assert.isTrue(report.skipped.some(({ key, files }) => key === MTK_A && files.includes(GENERAL)))
    // The database still has SSD, so its portions are not missing yet.
    assert.deepEqual(report.missing, [])
    assert.equal(await valueOf(MTK_A, 'fingerprint'), before.fingerprint)
    // The console compares this with the stored one (`out_of_sync`).
    const current = await currentPortion(MTK_A, root)
    assert.notEqual(current!.fingerprint, before.fingerprint)

    await recordImported(root)
    const after = await syncDataReview({ root })
    assert.deepEqual(after.changed, [MTK_A])
    assert.lengthOf(after.missing, 3)
  })

  test('marks a removed file as missing and keeps its history (7)', async ({ assert }) => {
    await syncDataReview({ root })
    const path = 'catalogs/extracurriculars.json'
    assert.deepEqual(await fileUsage(path), { usable: true })
    await unlink(join(root, path))
    await assertSync(assert, root, { missing: [`file:${path}`] })
    const unit = await unitOf(`file:${path}`)
    assert.isNotNull(unit.missingSince)
    assert.isFalse(unit.usable)
    assert.lengthOf(await DataReview.query(owner()).where('unitId', unit.id), 1)
    assert.deepEqual(await fileUsage(path), { usable: false, reason: 'missing' })
    assert.deepEqual(await fileUsage('catalogs/lain.json'), { usable: false, reason: 'no_unit' })
  })

  test('fails without a data directory, and in the build none is left out (8, 9)', async ({
    assert,
  }) => {
    await rm(join(root, 'taxonomy'), { recursive: true })
    ace.ui.switchMode('raw')
    const command = await ace.create(DataReviewSync, ['--root', root])
    await command.exec()
    command.assertFailed()
    assert.equal(await DataReviewUnit.query(owner()).first(), null)

    const pattern = /docs\/data\/\{([^}]+)\}/.exec(
      readFileSync(app.makePath('adonisrc.ts'), 'utf8')
    )
    assert.includeMembers(pattern![1].split(','), [...reviewedDirectories])
  })

  test('has SMP and MTs portions that are not in use yet (10)', async ({ assert }) => {
    await syncDataReview({ root })
    const unit = await unitOf(SMP_MTK)
    assert.deepEqual(unit.usedByLevels, ['mts'])
    const input = { schoolYear: '2026/2027', region: null, grade: 7, subjectCode: 'MTK' }
    assert.deepEqual(await subjectUsage({ ...input, level: 'smp' }), {
      usable: false,
      reason: 'not_approved',
    })
    await unit.merge({ validatorApprovedAt: DateTime.now() }).save()
    for (const level of ['smp', 'mts'] as const) {
      assert.deepEqual(await subjectUsage({ ...input, level }), {
        usable: false,
        reason: 'version_not_active',
      })
    }
  })

  test("records Pemilik's approval from the files, never Tim Validasi's (11, 12)", async ({
    assert,
  }) => {
    await editData(root, 'catalogs/archive-classification.json', (data) => {
      data.meta.review = {
        reviewer: 'Pemilik SIGRAK',
        status: 'pending',
        reviewed_on: '2026-12-20',
      }
    })
    await editData(root, FACET, (data) => {
      data.meta.review.reviewer = 'Tim Validasi SIGRAK'
    })
    const report = await syncDataReview({ root })

    const { curation } = subject(await readData(root, GENERAL), 'MTK')
    const unit = await unitOf(MTK_A)
    assert.equal(
      unit.ownerApprovedAt!.setZone('Asia/Jakarta').toISO(),
      DateTime.fromISO(curation.reviewed_on, { zone: 'Asia/Jakarta' }).toISO()
    )
    const [review] = await DataReview.query(owner()).where('unitId', unit.id)
    assert.include(review.serialize(), { party: 'owner', source: 'file', staffUserId: null })
    assert.equal(review.decidedOn.toISODate(), curation.reviewed_on)

    const units = await DataReviewUnit.query(owner())
    assert.isTrue(units.every(({ validatorApprovedAt }) => validatorApprovedAt === null))
    for (const row of units.filter(({ kind }) => kind === 'curriculum')) {
      assert.equal(row.ownerApprovedAt !== null, ['sd', 'mi'].includes(row.level!), row.key)
    }
    assert.isNull(await valueOf('file:catalogs/archive-classification.json', 'ownerApprovedAt'))
    assert.isNull(await valueOf(`file:${FACET}`, 'ownerApprovedAt'))
    assert.deepEqual(report.namesValidator, [`file:${FACET}`])
  })

  test('approves changed content only with a later date (13)', async ({ assert }) => {
    await syncDataReview({ root })
    const path = 'catalogs/form-options.json'
    const key = `file:${path}`
    const { decidedOn } = await DataReview.query(owner())
      .where('unitId', await valueOf(key, 'id'))
      .firstOrFail()

    await editData(root, path, (data) => (data.uji = 1))
    await syncDataReview({ root })
    let unit = await unitOf(key)
    assert.equal(unit.round, 2)
    assert.isNull(unit.ownerApprovedAt)
    assert.isFalse(unit.usable)

    // The sign-off follows later: same content, so the same round (§14, 10).
    const later = decidedOn.plus({ days: 1 }).toISODate()!
    await editData(root, path, (data) => (data.meta.review.reviewed_on = later))
    await assertSync(assert, root, { approvedFromFile: [key] })
    unit = await unitOf(key)
    assert.equal(unit.round, 2)
    assert.isTrue(unit.usable)
    await assertSync(assert, root, { approvedFromFile: [] })
  })

  test('starts a round as the cause asks, and keeps a stop', async ({ assert }) => {
    await syncDataReview({ root })
    const staff = await createStaff()
    const held = await unitOf(MTK_A)
    const now = DateTime.now()
    await held
      .merge({
        claimedById: staff.id,
        claimedAt: now,
        validatorApprovedAt: now,
        rejectionOpen: true,
        stoppedAt: now,
        stoppedById: staff.id,
        stopReason: 'Uji',
      })
      .save()
    await db.transaction((trx) => startNewRound(trx, held, 'reopen'))
    let unit = await unitOf(MTK_A)
    assert.equal(unit.round, 2)
    assert.isNotNull(unit.ownerApprovedAt)
    assert.isNull(unit.validatorApprovedAt)
    assert.isNull(unit.claimedById)
    assert.isFalse(unit.rejectionOpen)
    assert.isNotNull(unit.stoppedAt)

    const version = 'ALOKASI-MI-KMA-1503-2025'
    const units = await db.transaction((trx) => startNewRoundForVersion(trx, version))
    assert.includeMembers(
      units.map(({ key }) => key),
      [FIK_A]
    )
    assert.isTrue(units.every(({ level }) => level === 'mi'))
    // SD keeps its approval when only MI's own JP goes back to draft (D-704).
    unit = await unitOf(MTK_A)
    assert.include(unit.versionCodes, version)
    assert.equal(unit.round, 2)
    assert.isNotNull(unit.ownerApprovedAt)

    // The owning level's JP, and the topics, start a new round.
    for (const [index, code] of [
      'STRUKTUR-SD-PERMENDIKDASMEN-13-2025',
      'SIGRAK-SD-2026-R1',
    ].entries()) {
      await db.transaction((trx) => startNewRoundForVersion(trx, code))
      // The old date in the file does not approve it again (36).
      await syncDataReview({ root })
      unit = await unitOf(MTK_A)
      assert.equal(unit.round, 3 + index, code)
      assert.isNull(unit.ownerApprovedAt)
    }
  })

  test('a fix request keeps a review open, also when the needed number was reached (§5.1)', async ({
    assert,
  }) => {
    const staff = await createStaff()
    await syncDataReview({ root })
    const unit = await unitOf(SMP_MTK)
    for (const verdict of ['approved', 'changes_requested'] as const) {
      const reviewer = verdict === 'approved' ? staff : await createStaff()
      await DataReview.create(
        {
          unitId: unit.id,
          round: 1,
          fingerprint: unit.fingerprint,
          party: 'validator',
          verdict,
          source: 'console',
          staffUserId: reviewer.id,
          decidedOn: DateTime.now(),
          checklist: verdict === 'approved' ? { version: 1, items: { cp_official: 'ok' } } : null,
        },
        { connection: OWNER_CONNECTION }
      )
    }
    await assertSync(assert, root, { completed: [] })
    assert.isFalse(await valueOf(SMP_MTK, 'usable'))
  })

  test('completes a review after the needed number went down, and names who prepared it', async ({
    assert,
  }) => {
    const staff = await createStaff()
    const preparer = await createStaff()
    await syncDataReview({ root, staffId: preparer.id })
    const unit = await unitOf(SMP_MTK)
    assert.deepEqual(unit.preparedByIds, [preparer.id])
    await DataReview.create(
      {
        unitId: unit.id,
        round: 1,
        fingerprint: unit.fingerprint,
        party: 'validator',
        verdict: 'approved',
        source: 'console',
        staffUserId: staff.id,
        decidedOn: DateTime.now(),
        checklist: { version: 1, items: { cp_official: 'ok' } },
      },
      { connection: OWNER_CONNECTION }
    )
    await assertSync(assert, root, { completed: [SMP_MTK] })
    assert.isTrue(await valueOf(SMP_MTK, 'usable'))

    const logs = await db.from('staff_activity_logs').where('action', 'data_review.sync')
    assert.lengthOf(logs, 2)
    assert.include(logs[1].changes, { completed: 1, changed: 0 })
  })

  test('who prepared a portion is added and never removed (§6, D-339)', async ({ assert }) => {
    const [first, second, third] = [await createStaff(), await createStaff(), await createStaff()]
    await syncDataReview({ root, staffId: first.id })
    await editData(root, GENERAL, (data) => {
      subject(data, 'MTK').topics.find((topic: any) => topic.phase === 'A').title = 'Judul baru'
    })
    await recordImported(root)
    const report = await syncDataReview({ root, staffId: second.id })
    assert.deepEqual(report.prepared, [MTK_A])
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [first.id, second.id])
    assert.deepEqual(await valueOf(FIK_A, 'preparedByIds'), [first.id])
    await syncDataReview({ root })
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [first.id, second.id])

    // Unchanged portions by key, or by a data file with or without its folder.
    const named = await syncDataReview({
      root,
      staffId: third.id,
      portions: [FIK_A, `docs/data/${FACET}`],
    })
    assert.sameMembers(named.prepared, [FIK_A, `file:${FACET}`])
    assert.deepEqual(await valueOf(FIK_A, 'preparedByIds'), [first.id, third.id])
    assert.deepEqual(await valueOf(`file:${FACET}`, 'preparedByIds'), [first.id, third.id])
    assert.equal(await valueOf(FIK_A, 'round'), 1)
    await syncDataReview({ root, staffId: third.id, portions: [FIK_A] })
    assert.deepEqual(await valueOf(FIK_A, 'preparedByIds'), [first.id, third.id])
  })

  test('warns about curriculum portions whose new content nobody was named for (§6)', async ({
    assert,
  }) => {
    const first = await syncDataReview({ root })
    assert.includeMembers(first.withoutPreparer, [MTK_A, SMP_MTK, `file:${FACET}`])
    const edit = (title: string) =>
      editData(root, GENERAL, (data) => {
        subject(data, 'MTK').topics.find((topic: any) => topic.phase === 'A').title = title
      })
    await edit('Judul satu')
    await recordImported(root, [GENERAL, RELIGION])
    await assertSync(assert, root, { changed: [MTK_A], withoutPreparer: [MTK_A] })

    // Imported with --by, but that sync failed: the next one knows who it was.
    const staff = await createStaff()
    await edit('Judul dua')
    await recordImported(root, [GENERAL, RELIGION])
    await recordImport(staff, 'SIGRAK-SD-2026-R1', { file: GENERAL, changes: 1 })
    await assertSync(assert, root, { changed: [MTK_A], withoutPreparer: [] })

    // An importer of earlier content did not make the next one.
    await edit('Judul tiga')
    await recordImported(root, [GENERAL, RELIGION])
    await assertSync(assert, root, { changed: [MTK_A], withoutPreparer: [MTK_A] })
  })

  /** A verdict of the current round, as the console records it. */
  async function verdictOf(
    key: string,
    staffId: number,
    party: 'validator' | 'owner' = 'validator',
    verdict: 'approved' | 'rejected' = 'approved'
  ) {
    const unit = await unitOf(key)
    await DataReview.create(
      {
        unitId: unit.id,
        round: unit.round,
        fingerprint: unit.fingerprint,
        party,
        verdict,
        source: 'console',
        staffUserId: staffId,
        decidedOn: DateTime.now(),
        checklist: party === 'validator' ? { version: 1, items: {} } : null,
      },
      { connection: OWNER_CONNECTION }
    )
  }

  test('a verdict of somebody named as preparer later no longer counts (§6, D-339)', async ({
    assert,
  }) => {
    const [maker, other, third] = [await createStaff(), await createStaff(), await createStaff()]
    await syncDataReview({ root })
    const now = DateTime.now()
    await verdictOf(SMP_MTK, maker.id)
    const mtk = await unitOf(SMP_MTK)
    await mtk.merge({ validatorApprovedAt: now }).save()
    // Approved by Pemilik in the file, and rejected by the maker.
    await verdictOf(FIK_A, maker.id, 'validator', 'rejected')
    const fik = await unitOf(FIK_A)
    await fik.merge({ rejectionOpen: true }).save()
    // Two others are enough without the maker.
    for (const { id } of [maker, other]) await verdictOf(SMP_BIN, id)
    const bin = await unitOf(SMP_BIN)
    await bin.merge({ validatorApprovedAt: now }).save()

    const name = (staffId: number, ...portions: string[]) =>
      syncDataReview({ root, staffId, portions })
    const report = await name(maker.id, SMP_MTK, FIK_A, SMP_BIN, MTK_A)
    assert.sameMembers(report.withdrawn, [SMP_MTK, FIK_A, SMP_BIN])
    assert.match(
      syncSummary(report)
        .map(({ message }) => message)
        .join('\n'),
      /3 portion\(s\) already had a verdict/
    )
    assert.isFalse(await valueOf(SMP_MTK, 'usable'))
    assert.isNull(await valueOf(SMP_MTK, 'validatorApprovedAt'))
    assert.isFalse(await valueOf(FIK_A, 'rejectionOpen'))
    assert.isNotNull(await valueOf(FIK_A, 'ownerApprovedAt'))
    assert.isNotNull(await valueOf(SMP_BIN, 'validatorApprovedAt'))
    // Later syncs do not count it again, and name nobody twice.
    await assertSync(assert, root, { completed: [], withdrawn: [] })
    const twice = await name(maker.id, SMP_MTK)
    assert.deepEqual(twice.withdrawn, [])

    // With two needed, the approval of the remaining person is not enough.
    await setGlobalSetting('data_review.validator_approvals', 2)
    await verdictOf(SMP_BIN, third.id)
    const afterThird = await name(third.id, SMP_BIN)
    assert.deepEqual(afterThird.withdrawn, [SMP_BIN])
    assert.isNull(await valueOf(SMP_BIN, 'validatorApprovedAt'))
    await assertSync(assert, root, { completed: [] })
  })

  test("Pemilik's own approval falls when they prepared the data; one from the file stays (§6)", async ({
    assert,
  }) => {
    const pemilik = await createStaff(['owner'])
    await syncDataReview({ root })
    for (const key of [SMP_MTK, SMP_BIN]) {
      await verdictOf(key, pemilik.id, 'owner')
      const unit = await unitOf(key)
      await unit.merge({ ownerApprovedAt: DateTime.now() }).save()
      // The approval is kept into the new round, and so is who gave it.
      await db.transaction((trx) => startNewRound(trx, unit, 'reopen'))
    }
    // The file approves the same content after that.
    const bin = await unitOf(SMP_BIN)
    await DataReview.create(
      {
        unitId: bin.id,
        round: bin.round,
        fingerprint: bin.fingerprint,
        party: 'owner',
        verdict: 'approved',
        source: 'file',
        staffUserId: null,
        decidedOn: DateTime.now(),
      },
      { connection: OWNER_CONNECTION }
    )
    const report = await syncDataReview({
      root,
      staffId: pemilik.id,
      portions: [SMP_MTK, SMP_BIN, MTK_A],
    })
    assert.deepEqual(report.withdrawn, [SMP_MTK])
    assert.isNull(await valueOf(SMP_MTK, 'ownerApprovedAt'))
    assert.isNotNull(await valueOf(SMP_BIN, 'ownerApprovedAt'))
    assert.isNotNull(await valueOf(MTK_A, 'ownerApprovedAt'))
  })

  const SD = 'SIGRAK-SD-2026-R1'
  const BIN_A = 'curriculum:SIGRAK-SD-2026-R1:BIN:A'
  const editTopic = (code: string, title: string) =>
    editData(root, GENERAL, (data) => {
      subject(data, code).topics.find((topic: any) => topic.phase === 'A').title = title
    })
  const lastLog = async () => {
    const { changes } = await db
      .from('staff_activity_logs')
      .where('action', 'data_review.sync')
      .orderBy('id', 'desc')
      .firstOrFail()
    return changes as Record<string, any>
  }

  test('an importer prepares only the portions the import changed (22, D-706)', async ({
    assert,
  }) => {
    const [validator, other] = [await createStaff(['validator']), await createStaff(['validator'])]
    await syncDataReview({ root })
    await db.from('data_review_units').update({ owner_approved_at: null })
    for (const key of [MTK_A, BIN_A, FIK_A]) {
      await verdictOf(key, validator.id)
      const unit = await unitOf(key)
      await unit.merge({ validatorApprovedAt: DateTime.now() }).save()
    }
    // Somebody imported into the version long ago: not into this change.
    await recordImport(other, SD, { file: GENERAL, changes: 1 })
    await syncDataReview({ root })

    await editTopic('MTK', 'Judul satu')
    await recordImported(root)
    await recordImport(validator, SD, { file: GENERAL, changes: 1 })
    const report = await syncDataReview({ root, staffId: validator.id })
    assert.deepEqual(report.changed, [MTK_A])
    assert.isFalse(await valueOf(MTK_A, 'usable'))
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [validator.id])
    for (const key of [BIN_A, FIK_A]) {
      assert.isTrue(await valueOf(key, 'usable'), key)
      assert.isFalse(isOwnData(validator, await unitOf(key)), key)
    }
    const log = await lastLog()
    assert.deepEqual(log.changed_portions, [MTK_A])
    await assertSync(assert, root, { completed: [], withdrawn: [] })
    assert.isTrue(await valueOf(BIN_A, 'usable'))
  })

  test('a sync that runs later, or names somebody else, knows who imported (22, D-706)', async ({
    assert,
  }) => {
    const [first, second, third] = [await createStaff(), await createStaff(), await createStaff()]
    // Imported before the first sync ever: the new portions take the person.
    await recordImport(first, 'SIGRAK-MI-2026-R1', { file: MI_TOPICS, changes: 1 })
    await syncDataReview({ root })
    assert.deepEqual(await valueOf(FIK_A, 'preparedByIds'), [first.id])
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [])

    // The JP is imported by one person, while a topic file is still waiting: skipped.
    await editData(root, MI_JP_FILE, (data) => {
      const grade = data.grades.find((row: any) => row.grades.includes(1))
      grade.subjects.find((row: any) => row.key === 'matematika').intrakurikuler += 36
    })
    await editTopic('BIN', 'Judul dua')
    await recordImported(root, [MI_JP_FILE])
    await recordImport(second, MI_JP, { file: MI_JP_FILE, changes: 1 })
    const skipped = await syncDataReview({ root, staffId: second.id })
    assert.deepEqual(skipped.prepared, [])
    assert.isTrue(skipped.skipped.some(({ key }) => key === MTK_A))
    // A new round in between hides nothing.
    await db.transaction(async (trx) => startNewRound(trx, await unitOf(MTK_A), 'reopen'))

    await recordImported(root)
    await recordImport(third, SD, { file: GENERAL, changes: 1 })
    const later = await syncDataReview({ root, staffId: third.id })
    assert.sameMembers(later.changed, [MTK_A, BIN_A])
    assert.sameMembers(await valueOf(MTK_A, 'preparedByIds'), [second.id, third.id])
    // Nothing of the older import of another version.
    assert.notInclude(await valueOf(BIN_A, 'preparedByIds'), first.id)

    // Nobody knows who imported this one: every recorded importer of the version.
    await editTopic('MTK', 'Judul tiga')
    await recordImported(root)
    await db.from('data_review_units').update({ prepared_by_ids: [] })
    await assertSync(assert, root, { changed: [MTK_A], withoutPreparer: [MTK_A] })
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [third.id])
    assert.deepEqual(await valueOf(BIN_A, 'preparedByIds'), [])
  })

  test('publishing between two imports makes nobody else a preparer (D-706)', async ({
    assert,
  }) => {
    const [validator, content] = [await createStaff(), await createStaff()]
    await syncDataReview({ root })
    await recordImport(validator, MI_JP, { file: MI_JP_FILE, changes: 1 })
    await syncDataReview({ root })
    await db.from('curriculum_versions').where('code', MI_JP).update({ updated_at: new Date() })
    await editTopic('MTK', 'Judul baru')
    await recordImported(root, [GENERAL, RELIGION])
    await recordImport(content, SD, { file: GENERAL, changes: 1 })
    await assertSync(assert, root, { changed: [MTK_A], withoutPreparer: [] })
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [content.id])
  })

  test('a change through subjects.json has no known preparer (§6)', async ({ assert }) => {
    const staff = await createStaff()
    await syncDataReview({ root })
    await recordImport(staff, SD, { file: GENERAL, changes: 1 })
    await syncDataReview({ root })
    // MI borrows Matematika no more, so its JP leaves the portions.
    await editData(root, 'curriculum/subjects.json', (data) => {
      const row = subject(data, 'MTK')
      row.levels = row.levels.filter((level: string) => level !== 'mi')
    })
    const only = await syncDataReview({ root })
    assert.include(only.changed, MTK_A)
    assert.include(only.withoutPreparer, MTK_A)
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [])

    // Together with a named import nobody can tell them apart.
    await editData(root, 'curriculum/subjects.json', (data) => {
      subject(data, 'MTK').levels.push('mi')
    })
    await editTopic('BIN', 'Judul baru')
    await recordImported(root)
    await recordImport(staff, SD, { file: GENERAL, changes: 1 })
    const both = await syncDataReview({ root })
    assert.include(both.withoutPreparer, MTK_A)
    assert.deepEqual(await valueOf(BIN_A, 'preparedByIds'), [staff.id])
  })

  test('naming somebody as preparer ends their hold, also without a verdict (§6)', async ({
    assert,
  }) => {
    const [holder, other] = [await createStaff(['validator']), await createStaff(['validator'])]
    await syncDataReview({ root })
    for (const [key, { id }] of [
      [MTK_A, holder],
      [BIN_A, other],
    ] as const) {
      const unit = await unitOf(key)
      await unit.merge({ claimedById: id, claimedAt: DateTime.now() }).save()
    }
    await verdictOf(SMP_MTK, holder.id)
    const report = await syncDataReview({
      root,
      staffId: holder.id,
      portions: [MTK_A, BIN_A, SMP_MTK],
    })
    assert.deepEqual(report.released, [MTK_A])
    assert.isNull(await valueOf(MTK_A, 'claimedById'))
    assert.isNull(await valueOf(MTK_A, 'claimedAt'))
    assert.equal(await valueOf(BIN_A, 'claimedById'), other.id)
    assert.equal(await valueOf(MTK_A, 'round'), 1)
    // The log names the portions, no person besides who ran it.
    const log = await lastLog()
    assert.deepEqual(log.released_portions, [MTK_A])
    assert.deepEqual(log.withdrawn_portions, [SMP_MTK])
    assert.notInclude(JSON.stringify(log), holder.name)
  })

  test('new content of one school year marks a stop on another year of the package (30)', async ({
    assert,
  }) => {
    const path = 'calendar/national-holidays-2026-2027.json'
    const next = 'calendar/national-holidays-2027-2028.json'
    await writeFile(join(root, next), await readFile(join(root, path)))
    await syncDataReview({ root })
    const unit = await unitOf(`file:${path}`)
    const stop = { stoppedAt: DateTime.now(), stoppedById: 1, stopReason: 'Uji' }
    await unit.merge(stop).save()
    await editData(root, 'calendar/region-jawa-tengah-2026-2027.json', (data) => (data.uji = 1))
    await syncDataReview({ root })
    assert.isFalse(await valueOf(`file:${path}`, 'changedSinceStop'))
    await editData(root, next, (data) => (data.uji = 1))
    await assertSync(assert, root, { changed: [`file:${next}`] })
    assert.isTrue(await valueOf(`file:${path}`, 'changedSinceStop'))
    assert.equal(await valueOf(`file:${path}`, 'round'), 1)
  })

  test('a version is not published on approvals of other content (§7.3)', async ({ assert }) => {
    const curator = await createStaff(['curriculum'])
    await syncDataReview({ root })
    const versions = () => db.from('curriculum_versions').where('code', MI_JP)
    await versions().update({ status: 'draft', published_at: null })
    const { id } = await versions().firstOrFail()
    const refusal = async () => {
      try {
        await publish(curator, Number(id), { root })
        return null
      } catch (error) {
        return (error as CurriculumReviewRefusedException).reason
      }
    }
    const editJp = () =>
      editData(root, MI_JP_FILE, (data) => {
        for (const table of data.grades) {
          for (const row of table.subjects) row.uji = (row.uji ?? 0) + 1
        }
      })
    const approveAll = () =>
      db.from('data_review_units').update({ owner_approved_at: new Date() }) as Promise<unknown>

    // The corrected JP is imported, the topics of the same portions are not: they are skipped.
    await editJp()
    await editData(root, GENERAL, (data) => {
      for (const row of data.subjects) for (const topic of row.topics) topic.title += ' (baru)'
    })
    await editData(root, MI_TOPICS, (data) => {
      for (const row of data.subjects) for (const topic of row.topics) topic.title += ' (baru)'
    })
    await recordImported(root, [MI_JP_FILE])
    const report = await syncDataReview({ root })
    assert.isTrue(report.skipped.some(({ key }) => key === FIK_A))
    assert.isTrue(await valueOf(FIK_A, 'usable'))
    assert.equal(await refusal(), 'out_of_sync')

    await recordImported(root)
    await syncDataReview({ root })
    assert.equal(await refusal(), 'nothing_approved')
    await approveAll()

    // The import is there, its sync is not.
    await editJp()
    await recordImported(root)
    assert.isTrue(await valueOf(FIK_A, 'usable'))
    assert.equal(await refusal(), 'out_of_sync')

    // The same content again, but a file on disk that is not the imported one.
    await syncDataReview({ root })
    await approveAll()
    await editData(root, MI_JP_FILE, (data) => (data.source.uji = 1))
    assert.equal(await refusal(), 'out_of_sync')
    await recordImported(root)
    // Also from a file elsewhere, whose rows no portion shows.
    const { meta } = await versions().firstOrFail()
    const record = (files: object) => versions().update({ meta: JSON.stringify({ files }) })
    await record({
      ...meta.files,
      'tmp/koreksi-jp.json': { sha256: 'x', dataset: 'mi_allocation' },
    })
    assert.equal(await refusal(), 'out_of_sync')
    const { strays } = await syncDataReview({ root })
    assert.deepEqual(strays, [`${MI_JP}: tmp/koreksi-jp.json`])
    // Nor while it holds JP rows its file no longer lists (D-229).
    await versions().update({ meta: JSON.stringify({ files: meta.files, kept_allocations: 1 }) })
    assert.equal(await refusal(), 'out_of_sync')
    await record(meta.files)
    assert.isNull(await refusal())
  })

  test('data-review:sync fails when --by recorded nobody, and warns without it (§6)', async ({
    assert,
    cleanup,
  }) => {
    ace.ui.switchMode('raw')
    cleanup(() => ace.ui.switchMode('normal'))
    const staff = await createStaff()
    const run = async (...flags: string[]) => {
      ace.ui.logger.flushLogs()
      const command = await ace.create(DataReviewSync, ['--root', root, ...flags])
      await command.exec()
      return {
        code: command.exitCode,
        output: ace.ui.logger
          .getLogs()
          .map(({ message }) => message)
          .join('\n'),
      }
    }
    const by = ['--by', staff.email]
    const warning = /portion\(s\) new or changed without --by/
    const first = await run()
    assert.equal(first.code, 0)
    assert.match(first.output, warning)
    const again = await run()
    assert.notMatch(again.output, warning)

    const nobody = await run(...by)
    assert.equal(nobody.code, 1)
    assert.include(nobody.output, 'recorded nobody')
    const named = await run(...by, '--portion', MTK_A, '--portion', FACET)
    assert.equal(named.code, 0, named.output)
    assert.deepEqual(await valueOf(MTK_A, 'preparedByIds'), [staff.id])
    assert.deepEqual(await valueOf(`file:${FACET}`, 'preparedByIds'), [staff.id])

    // A portion the sync skips cannot get a preparer: it is named, and nothing is written.
    await editData(root, GENERAL, (data) => {
      subject(data, 'MTK').topics.find((topic: any) => topic.phase === 'A').title = 'Judul baru'
    })
    const other = await createStaff()
    const skipped = await run('--by', other.email, '--portion', FIK_A, '--portion', MTK_A)
    assert.equal(skipped.code, 1)
    assert.include(skipped.output, `${MTK_A} (${GENERAL})`)
    assert.notInclude(skipped.output, `${FIK_A} (`)
    assert.deepEqual(await valueOf(FIK_A, 'preparedByIds'), [])
    const unnamed = await run('--by', other.email)
    assert.equal(unnamed.code, 1)
    assert.include(unnamed.output, 'were skipped')
    assert.notInclude(unnamed.output, 'no portion is new or changed')
    await recordImported(root)

    for (const wrong of [
      [...by, '--portion', 'curriculum:LAIN:MTK:A'],
      ['--portion', MTK_A],
      ['--by', 'tidak-ada@uji.test'],
    ]) {
      const { code } = await run(...wrong)
      assert.equal(code, 1, wrong.join(' '))
    }
  })
})

test.group('Data review | after a fresh import', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(asOwner)
  group.each.setup(() => PolicyProfileResolver.clearCache())

  test('makes SD and MI subjects usable once published (39)', async ({ assert }) => {
    ace.ui.switchMode('raw')
    const command = await ace.create(CurriculumImport, [])
    await command.exec()
    assert.equal(command.exitCode, 0, JSON.stringify(ace.ui.logger.getLogs().slice(-4)))
    const input = { schoolYear: '2026/2027', region: 'Jawa Tengah', grade: 1 }
    assert.deepEqual(await subjectUsage({ ...input, level: 'sd', subjectCode: 'MTK' }), {
      usable: false,
      reason: 'version_not_active',
    })

    await publishImportedVersions()
    assert.deepEqual(await subjectUsage({ ...input, level: 'sd', subjectCode: 'MTK' }), {
      usable: true,
    })
    const mi = await subjectUsages({ ...input, level: 'mi' })
    assert.deepEqual(mi.get('MTK'), { usable: true })
    assert.deepEqual(mi.get('FIK'), { usable: true })
    // The six religions of SD are not MI subjects.
    assert.isFalse(mi.has('PAI'))
    assert.deepEqual(await subjectUsage({ ...input, level: 'mi', subjectCode: 'PAI' }), {
      usable: false,
      reason: 'no_unit',
    })

    const now = DateTime.now()
    const unit = await unitOf(MTK_A)
    await unit.merge({ stoppedAt: now, stoppedById: 1, stopReason: 'Uji' }).save()
    assert.deepEqual(await subjectUsage({ ...input, level: 'mi', subjectCode: 'MTK' }), {
      usable: false,
      reason: 'stopped',
    })
  }).timeout(120_000)
})
