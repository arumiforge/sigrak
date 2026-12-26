import type { Assert } from '@japa/assert'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import StaffUser from '#models/staff_user'
import type { StaffRole } from '#staff/roles'
import { loadStaffAccess, StaffForbiddenException } from '#staff/access'
import { attentionFor } from '#staff/console_home'
import { EXTRACURRICULAR_BASE_CODE } from '#layers/domains/extracurricular_import'
import { NATIONAL_PACKAGE_CODE } from '#calendar/data_files'
import { staffReadTransaction, staffTransaction } from '#tenancy/tenant_transaction'
import { createStaff } from '#tests/helpers'
import { createPackage, layerFixtures } from '#tests/layers'
import { setGlobalSetting } from '#tests/settings'
import DataReview from '../../../app/curriculum/models/data_review.js'
import DataReviewRemark from '../../../app/curriculum/models/data_review_remark.js'
import DataReviewUnit from '../../../app/curriculum/models/data_review_unit.js'
import {
  claim,
  DataReviewRefusedException,
  decide,
  ownerApprove,
  release,
  reopen,
  resume,
  stop,
  waitForFix,
  type DataReviewRefusal,
  type DecisionInput,
} from '../../../app/curriculum/data_review/decisions.js'
import { lockUnit, startNewRound } from '../../../app/curriculum/data_review/rounds.js'
import { detailPage, listPage } from '../../../app/curriculum/data_review/pages.js'
import { waitingWork } from '../../../app/curriculum/data_review/waiting_work.js'
import { subjectUsage, subjectUsages } from '../../../app/curriculum/data_review/usage.js'
import type { FilePortion } from '../../../app/curriculum/data_review/portion.js'
import { publish } from '../../../app/curriculum/console/review.js'
import { changeFiles, createRealPortion, knowFiles, onlyPortions } from './data_review_fixtures.js'

/**
 * What Tim Validasi and Pemilik do with a portion (RS-62). Numbers in
 * test names refer to docs/drafts/data-validation-flow.md §18.
 */

const MTK_A = 'curriculum:SIGRAK-SD-2026-R1:MTK:A'
const BIN_A = 'curriculum:SIGRAK-SD-2026-R1:BIN:A'
const SMP_MTK = 'curriculum:SIGRAK-SMP-2026-R1:MTK:D'
const BIG_SD = 'curriculum:SIGRAK-SD-2026-R1:BIG:B'
const FIK_A = 'curriculum:SIGRAK-MI-2026-R1:FIK:A'
const NATIONAL = 'file:calendar/national-holidays-2026-2027.json'
const REGION = 'file:calendar/region-jawa-tengah-2026-2027.json'
const REGION_PACKAGE = 'KALDIK-JATENG-2026-2027-6H'
const EXTRACURRICULARS = 'file:catalogs/extracurriculars.json'
const FACET = 'file:taxonomy/facet-a-policy.json'
const PROFILE = 'file:profiles/sd.json'

const SECRET = 'Kalimat rahasia peninjau'
const FULL = {
  cp_official: 'ok',
  tp_covers_cp: 'ok',
  atp_and_jp: 'ok',
  focus_linked: 'ok',
  issues_resolved: 'ok',
  sources_noted: 'ok',
} as const
const remarks = [{ part: '*', reason: SECRET, proposed: `${SECRET}, usulan` }]

const owner = () => ({ client: db.connection('owner') })
const unitOf = (id: number) => DataReviewUnit.query(owner()).where('id', id).firstOrFail()
const valueOf = async <K extends keyof DataReviewUnit>(id: number, name: K) => {
  const unit = await unitOf(id)
  return unit[name]
}
const reviewsOf = (id: number) => DataReview.query(owner()).where('unitId', id).orderBy('id')
const logs = async () =>
  (await db.connection('owner').from('staff_activity_logs').orderBy('id')) as {
    action: string
    staff_user_id: string | number
    subject_id: string
    changes: Record<string, unknown>
  }[]

async function person(roles: StaffRole[], scope: { levels?: string[]; fields?: string[] } = {}) {
  const staff = await createStaff(roles, scope as Parameters<typeof createStaff>[1])
  await loadStaffAccess(staff)
  return staff
}

async function inUse(...input: Parameters<typeof detailPage>) {
  const { unit } = await detailPage(...input)
  return unit.inUse
}

async function seen(id: number) {
  const { round, fingerprint } = await unitOf(id)
  return { round, fingerprint }
}

/** Takes the portion and decides, as one validator. */
async function review(
  staff: Awaited<ReturnType<typeof person>>,
  id: number,
  input: Omit<DecisionInput, 'round' | 'fingerprint'>
) {
  await claim(staff, id)
  return decide(staff, id, { ...(await seen(id)), ...input })
}
const approve = { verdict: 'approved', checklist: FULL } as const
const reject = { verdict: 'rejected', remarks } as const
const askFix = { verdict: 'changes_requested', remarks } as const

async function assertRefused(
  assert: Assert,
  work: Promise<unknown>,
  reason: DataReviewRefusal,
  name?: string
) {
  const error = await work.then(
    () => null,
    (caught: unknown) => caught
  )
  assert.instanceOf(error, DataReviewRefusedException, `expected ${reason}, got ${String(error)}`)
  assert.equal((error as DataReviewRefusedException).reason, reason)
  if (name) assert.equal((error as DataReviewRefusedException).values.name, name)
}

async function assertForbidden(assert: Assert, work: Promise<unknown>) {
  const error = await work.then(
    () => null,
    (caught: unknown) => caught
  )
  assert.instanceOf(error, StaffForbiddenException)
}

const clean = () => testUtils.db('owner').truncate()

test.group('Data review | Tim Validasi', (group) => {
  group.each.setup(clean)

  test('a validator takes, approves with the full checklist, and is logged (14, 43)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    await claim(staff, id)
    // Taking it again changes nothing.
    await claim(staff, id)
    assert.equal(await valueOf(id, 'claimedById'), staff.id)
    await decide(staff, id, { ...(await seen(id)), ...approve, note: SECRET })

    const unit = await unitOf(id)
    assert.isTrue(unit.usable)
    assert.isNotNull(unit.validatorApprovedAt)
    assert.isNull(unit.claimedById)
    const [row] = await reviewsOf(id)
    assert.deepInclude(row.serialize(), { party: 'validator', verdict: 'approved', round: 1 })
    assert.deepEqual(row.checklist, { version: 1, items: { ...FULL } })
    assert.equal(row.staffUserId, staff.id)
    const rows = await logs()
    assert.deepEqual(
      rows.map(({ action }) => action),
      ['data_review.claim', 'data_review.approve']
    )
    assert.equal(Number(rows[1].staff_user_id), staff.id)
    assert.deepEqual(rows[1].changes, { key: MTK_A, round: 1, verdict: 'approved' })
  })

  test('refuses an incomplete checklist and a wrong "Tidak berlaku" (15)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    await claim(staff, id)
    const partial = Object.fromEntries(Object.entries(FULL).slice(1))
    for (const checklist of [partial, { ...FULL, cp_official: 'na' as const }, undefined]) {
      const work = decide(staff, id, { ...(await seen(id)), verdict: 'approved', checklist })
      await assertRefused(assert, work, 'checklist_incomplete')
    }
    assert.lengthOf(await reviewsOf(id), 0)
    assert.equal(await valueOf(id, 'claimedById'), staff.id)
  })

  test('refuses a fix request or rejection without a remark or on an unknown part (16)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    await claim(staff, id)
    for (const verdict of ['changes_requested', 'rejected'] as const) {
      const input = { ...(await seen(id)), verdict }
      await assertRefused(assert, decide(staff, id, input), 'remarks_required')
      const unknown = [...remarks, { part: 'topic:tidak-ada', reason: 'Uji' }]
      await assertRefused(assert, decide(staff, id, { ...input, remarks: unknown }), 'unknown_part')
    }
    assert.lengthOf(await reviewsOf(id), 0)
  })

  test('stores remarks with their part, and an approved portion stays usable (17)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    await review(await person(['validator']), id, approve)
    for (const verdict of ['changes_requested', 'rejected'] as const) {
      await review(await person(['validator']), id, { verdict, remarks })
      const unit = await unitOf(id)
      assert.isTrue(unit.usable)
      assert.isNotNull(unit.validatorApprovedAt)
    }
    const stored = await DataReviewRemark.query(owner()).orderBy('id')
    assert.lengthOf(stored, 2)
    const { title } = await unitOf(id)
    assert.deepInclude(stored[0].serialize(), { position: 1, reason: SECRET })
    assert.equal(stored[0].partLabel, title)
  })

  test('of simultaneous claims exactly one succeeds (18)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    const people = [
      await person(['validator']),
      await person(['validator']),
      await person(['validator']),
    ]
    const results = await Promise.allSettled(people.map((staff) => claim(staff, id)))
    assert.lengthOf(
      results.filter(({ status }) => status === 'fulfilled'),
      1
    )
    for (const result of results) {
      if (result.status === 'fulfilled') continue
      assert.equal((result.reason as DataReviewRefusedException).reason, 'held_by_other')
    }
    assert.lengthOf(await logs(), 1)
  })

  test('only the holder decides, and a released holder no longer can (19)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    const other = await person(['validator'])
    const admin = await person(['admin'])
    const input = { ...(await seen(id)), ...approve }
    await assertRefused(assert, decide(staff, id, input), 'not_holder')
    await assertRefused(assert, release(staff, id), 'not_held')
    await claim(staff, id)
    await assertRefused(assert, decide(other, id, input), 'held_by_other', staff.name)
    await assertRefused(assert, claim(other, id), 'held_by_other', staff.name)
    await assertRefused(assert, release(other, id), 'held_by_other')
    await assertForbidden(assert, release(await person(['content']), id))

    await release(admin, id)
    await assertRefused(assert, decide(staff, id, input), 'not_holder')
    await assertRefused(assert, release(admin, id), 'not_held')
    await claim(other, id)
    await release(other, id)
    const rows = await logs()
    const released = rows.filter(({ action }) => action === 'data_review.release')
    assert.deepEqual(
      released.map(({ changes }) => changes),
      [
        { key: MTK_A, round: 1, holder_id: staff.id },
        { key: MTK_A, round: 1 },
      ]
    )
    assert.lengthOf(await reviewsOf(id), 0)
  })

  test('the hold of an inactive account, or of one without the power, can be taken over (20)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const left = await person(['validator'])
    await claim(left, id)
    await db
      .connection('owner')
      .from('staff_users')
      .where('id', left.id)
      .update({ disabled_at: new Date() })
    const next = await person(['validator'])
    await claim(next, id)
    assert.equal(await valueOf(id, 'claimedById'), next.id)

    await db
      .connection('owner')
      .from('staff_role_assignments')
      .where('staff_user_id', next.id)
      .update({ role: 'content' })
    const last = await person(['validator'])
    await claim(last, id)
    assert.equal(await valueOf(id, 'claimedById'), last.id)
  })

  test('an old round or fingerprint, or files that moved on, save nothing (21)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    const before = await seen(id)
    await claim(staff, id)
    for (const old of [
      { ...before, round: 2 },
      { ...before, fingerprint: 'b'.repeat(64) },
    ]) {
      await assertRefused(assert, decide(staff, id, { ...old, ...approve }), 'content_changed')
      await assertRefused(assert, ownerApprove(pemilik, id, old), 'content_changed')
    }
    const other = 'c'.repeat(64)
    await DataReviewUnit.query(owner()).where('id', id).update({ fingerprint: other })
    const input = { round: 1, fingerprint: other }
    await assertRefused(assert, decide(staff, id, { ...input, ...approve }), 'out_of_sync')
    await assertRefused(assert, ownerApprove(pemilik, id, input), 'out_of_sync')
    await assertRefused(assert, claim(await person(['validator']), id), 'out_of_sync')
    assert.lengthOf(await reviewsOf(id), 0)
    assert.isFalse(await valueOf(id, 'usable'))
  })

  test('who prepared the data cannot take, decide or approve as Pemilik; an importer of other portions can (22, D-706)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    const refuseBoth = async () => {
      await assertRefused(assert, claim(staff, id), 'own_data')
      const input = await seen(id)
      await assertRefused(assert, decide(staff, id, { ...input, ...approve }), 'own_data')
      await assertRefused(assert, ownerApprove(pemilik, id, input), 'own_data')
    }
    // The hold does not help: it was taken before the data was theirs.
    await DataReviewUnit.query(owner())
      .where('id', id)
      .update({
        prepared_by_ids: [staff.id, pemilik.id],
        claimed_by_id: staff.id,
        claimed_at: new Date(),
      })
    await refuseBoth()

    assert.lengthOf(await reviewsOf(id), 0)

    // They imported into every version, but not the content of this portion.
    await DataReviewUnit.query(owner()).where('id', id).update({ prepared_by_ids: [] })
    await db
      .connection('owner')
      .from('curriculum_versions')
      .update({ imported_by_ids: [staff.id, pemilik.id] })
    await decide(staff, id, { ...(await seen(id)), ...approve })
    await ownerApprove(pemilik, id, await seen(id))
    assert.lengthOf(await reviewsOf(id), 2)
  })

  test('the scope sorts the list and never blocks (23)', async ({ assert }) => {
    const old = { content_changed_at: new Date('2026-01-01') }
    const fikih = await createRealPortion(FIK_A, old)
    const taxonomy = await createRealPortion(FACET, old)
    const english = await createRealPortion(BIG_SD)
    const staff = await person(['validator'], { levels: ['sd'], fields: ['languages'] })
    const input = { mine: false, tab: null, page: 1 }
    const mine = await listPage(staff, input)
    assert.equal(mine.units[0].id, english)
    assert.deepEqual(
      mine.units.map(({ ownScope }) => ownScope),
      [true, false, false]
    )
    const plain = await listPage(await person(['validator']), input)
    assert.equal(plain.units[2].id, english)
    assert.sameMembers(
      plain.units.slice(0, 2).map(({ id }) => id),
      [fikih, taxonomy]
    )
    await review(staff, fikih, approve)
    assert.isTrue(await valueOf(fikih, 'usable'))
  })

  test('with the setting at 2 two people are needed; raising it later undoes nothing (24)', async ({
    assert,
  }) => {
    await setGlobalSetting('data_review.validator_approvals', 2)
    const id = await createRealPortion(MTK_A)
    const first = await person(['validator'])
    for (let again = 0; again < 2; again++) {
      await review(first, id, approve)
      const { unit } = await detailPage(first, id)
      assert.deepInclude(unit.validator, { state: 'partly_approved', approvals: 1, needed: 2 })
      assert.isFalse(await valueOf(id, 'usable'))
    }
    await review(await person(['validator']), id, approve)
    assert.isTrue(await valueOf(id, 'usable'))
    await setGlobalSetting('data_review.validator_approvals', 3)
    const detail = await detailPage(first, id)
    assert.equal(detail.unit.validator.state, 'approved')
    assert.isTrue(await valueOf(id, 'usable'))
  })

  test('the review is not complete while somebody still objects (§5.1)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    const critic = await person(['validator'])
    await review(critic, id, askFix)
    await review(await person(['validator']), id, approve)
    assert.isFalse(await valueOf(id, 'usable'))
    // The latest verdict of each person counts.
    await review(critic, id, approve)
    assert.isTrue(await valueOf(id, 'usable'))
  })

  test('Pemilik never decides as validator, Admin never approves as Pemilik (25)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const input = await seen(id)
    for (const roles of [['owner'], ['owner', 'validator']] as StaffRole[][]) {
      const pemilik = await person(roles)
      await assertForbidden(assert, claim(pemilik, id))
      await assertForbidden(assert, decide(pemilik, id, { ...input, ...approve }))
    }
    const admin = await person(['admin'])
    await assertForbidden(assert, ownerApprove(admin, id, input))
    await assertForbidden(assert, stop(admin, id, 'Uji'))
    await assertForbidden(assert, resume(admin, id))
    await assertForbidden(assert, waitForFix(admin, id))
    await assertForbidden(assert, reopen(admin, id))
  })

  test('one person never decides for both parties, also after a change of role (§6)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const other = await createRealPortion(FIK_A)
    const switched = async (staff: Awaited<ReturnType<typeof person>>, role: StaffRole) => {
      await db
        .connection('owner')
        .from('staff_role_assignments')
        .where('staff_user_id', staff.id)
        .update({ role })
      const fresh = await StaffUser.findOrFail(staff.id)
      await loadStaffAccess(fresh)
      return fresh
    }
    const first = await person(['validator'])
    await review(first, id, askFix)
    const asOwner = await switched(first, 'owner')
    await assertRefused(assert, ownerApprove(asOwner, id, await seen(id)), 'other_party')
    const page = await detailPage(asOwner, id)
    assert.isFalse(page.can.ownerApprove)
    assert.include(page.blocked, 'other_party')
    // In a new round the old verdict no longer counts.
    await reopen(asOwner, id)
    await ownerApprove(asOwner, id, await seen(id))

    const pemilik = await person(['owner'])
    await ownerApprove(pemilik, other, await seen(other))
    // The approval stays through "Buka lagi tinjauan", so it still counts.
    await reopen(pemilik, other)
    const asValidator = await switched(pemilik, 'validator')
    await assertRefused(assert, claim(asValidator, other), 'other_party')
    await DataReviewUnit.query(owner())
      .where('id', other)
      .update({ claimed_by_id: asValidator.id, claimed_at: new Date() })
    const decision = { ...(await seen(other)), ...approve }
    await assertRefused(assert, decide(asValidator, other, decision), 'other_party')
    assert.isNull(await valueOf(other, 'validatorApprovedAt'))
  })

  test('an SMP portion is decided while its versions are not imported (10)', async ({ assert }) => {
    const id = await createRealPortion(SMP_MTK, {}, 'draft')
    const staff = await person(['validator'])
    await review(staff, id, approve)
    assert.isTrue(await valueOf(id, 'usable'))
    const input = { schoolYear: '2026/2027', region: null, grade: 7, subjectCode: 'MTK' }
    assert.deepEqual(await subjectUsage({ ...input, level: 'smp' }, db.connection('owner')), {
      usable: false,
      reason: 'version_not_active',
    })
  })

  test('after a partial publish the other portions stay not approved (33)', async ({ assert }) => {
    await createRealPortion(MTK_A, { owner_approved_at: new Date() })
    await createRealPortion(BIN_A)
    const topics = 'SIGRAK-SD-2026-R1'
    const versions = () => db.connection('owner').from('curriculum_versions')
    await versions()
      .where('code', topics)
      .update({
        status: 'draft',
        published_at: null,
        meta: JSON.stringify({ files: { 'uji.json': { sha256: 'x' } } }),
      })
    const { id } = await versions().where('code', topics).first()
    await onlyPortions(MTK_A, BIN_A)
    await knowFiles([topics])
    await publish(await person(['curriculum']), Number(id))
    const usages = await subjectUsages(
      { schoolYear: '2026/2027', level: 'sd', region: null, grade: 1 },
      db.connection('owner')
    )
    assert.deepEqual(usages.get('MTK'), { usable: true })
    assert.deepEqual(usages.get('BIN'), { usable: false, reason: 'not_approved' })
  })

  test('a portion that is gone from the files is only read', async ({ assert }) => {
    const id = await createRealPortion(MTK_A, { missing_since: new Date() })
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    const input = await seen(id)
    await assertRefused(assert, claim(staff, id), 'missing')
    await assertRefused(assert, decide(staff, id, { ...input, ...approve }), 'missing')
    for (const work of [
      () => ownerApprove(pemilik, id, input),
      () => stop(pemilik, id, 'Uji'),
      () => resume(pemilik, id),
      () => waitForFix(pemilik, id),
      () => reopen(pemilik, id),
    ]) {
      await assertRefused(assert, work(), 'missing')
    }
    const detail = await detailPage(pemilik, id)
    assert.isFalse(Object.values(detail.can).some(Boolean))
    assert.include(detail.blocked, 'missing')
  })
})

test.group('Data review | Pemilik', (group) => {
  group.each.setup(clean)

  test('approves without a hold and without ending a review', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    await claim(staff, id)
    await ownerApprove(pemilik, id, await seen(id))
    const unit = await unitOf(id)
    assert.isTrue(unit.usable)
    assert.equal(unit.claimedById, staff.id)
    await assertRefused(assert, ownerApprove(pemilik, id, await seen(id)), 'already_approved')
    const [row] = await reviewsOf(id)
    assert.deepInclude(row.serialize(), { party: 'owner', source: 'console', checklist: null })
  })

  test('a rejection is urgent only for data in use; waiting closes it (27, 28)', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const staff = await person(['validator'])
    const unused = await createRealPortion(FIK_A)
    await review(staff, unused, reject)
    assert.isFalse(await valueOf(unused, 'rejectionOpen'))
    await assertRefused(assert, waitForFix(pemilik, unused), 'no_open_rejection')

    const id = await createRealPortion(MTK_A, { owner_approved_at: new Date() })
    await review(staff, id, reject)
    assert.isTrue(await valueOf(id, 'rejectionOpen'))
    await waitForFix(pemilik, id)
    const { unit } = await detailPage(pemilik, id)
    assert.deepInclude(unit, { usable: true, rejectionOpen: false, inUse: true })
    assert.equal(unit.validator.state, 'rejected')

    // Withdrawn by the same person: nothing is left to decide.
    await review(staff, id, reject)
    await review(staff, id, approve)
    assert.isFalse(await valueOf(id, 'rejectionOpen'))
  })

  test('approved data of a version that is not published is not in use (27)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A, { owner_approved_at: new Date() }, 'draft')
    await review(await person(['validator']), id, reject)
    assert.isFalse(await valueOf(id, 'rejectionOpen'))
  })

  test('a stop keeps only that portion out of use until it is ended (29)', async ({ assert }) => {
    const approved = { owner_approved_at: new Date() }
    const id = await createRealPortion(MTK_A, approved)
    const other = await createRealPortion(BIG_SD, approved)
    const pemilik = await person(['owner'])
    await review(await person(['validator']), id, reject)
    await assertRefused(assert, resume(pemilik, id), 'not_stopped')
    await stop(pemilik, id, SECRET)
    const stopped = await unitOf(id)
    assert.isFalse(stopped.usable)
    assert.isFalse(stopped.rejectionOpen)
    assert.equal(stopped.stopReason, SECRET)
    assert.isTrue(await valueOf(other, 'usable'))
    await assertRefused(assert, stop(pemilik, id, 'Lagi'), 'cannot_stop')

    await reopen(pemilik, id)
    await review(await person(['validator']), id, approve)
    assert.isFalse(await valueOf(id, 'usable'))
    await resume(pemilik, id)
    const unit = await unitOf(id)
    assert.isTrue(unit.usable)
    assert.isNull(unit.stoppedAt)
  })

  test('a level profile cannot be stopped (31)', async ({ assert }) => {
    const id = await createRealPortion(PROFILE, { owner_approved_at: new Date() })
    const pemilik = await person(['owner'])
    await assertRefused(assert, stop(pemilik, id, 'Uji'), 'cannot_stop')
    const detail = await detailPage(pemilik, id)
    assert.isFalse(detail.can.stop)
    assert.include(detail.blocked, 'cannot_stop')
  })

  test('reopening clears the verdicts of Tim Validasi and keeps the history (26, 32)', async ({
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    await review(staff, id, approve)
    await ownerApprove(pemilik, id, await seen(id))
    await reopen(pemilik, id)
    const { unit, reviews } = await detailPage(staff, id)
    assert.equal(unit.round, 2)
    assert.isNotNull(unit.ownerApprovedAt)
    assert.deepInclude(unit.validator, { state: 'waiting', approvals: 0, approvedAt: null })
    assert.deepEqual(
      reviews.map(({ round, current, party, by }) => ({ round, current, party, by })),
      [
        { round: 1, current: false, party: 'owner', by: pemilik.name },
        { round: 1, current: false, party: 'validator', by: staff.name },
      ]
    )
  })

  test('every change writes one log row without what somebody wrote (43)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A, { owner_approved_at: new Date() })
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    await claim(staff, id)
    await release(staff, id)
    await review(staff, id, { ...askFix, note: SECRET })
    await review(staff, id, reject)
    await waitForFix(pemilik, id)
    await stop(pemilik, id, SECRET)
    await resume(pemilik, id)
    await reopen(pemilik, id)
    const rows = await logs()
    assert.deepEqual(
      rows.map(({ action }) => action.replace('data_review.', '')),
      [
        'claim',
        'release',
        'claim',
        'request_changes',
        'claim',
        'reject',
        'wait',
        'stop',
        'resume',
        'reopen',
      ]
    )
    assert.isTrue(rows.every(({ subject_id: subject }) => subject === String(id)))
    assert.notInclude(JSON.stringify(rows), SECRET)
    assert.deepEqual(rows[9].changes, { key: MTK_A, round: 2 })
  })
})

test.group('Data review | log', (group) => {
  group.each.setup(clean)

  test('a change without its log row is undone (43)', async ({ assert, cleanup }) => {
    const id = await createRealPortion(MTK_A, { owner_approved_at: new Date() })
    const staff = await person(['validator'])
    const pemilik = await person(['owner'])
    await claim(staff, id)
    const decision = { ...(await seen(id)), ...reject }
    const before = await db.connection('owner').from('data_review_units').where('id', id).first()

    const table = 'ALTER TABLE staff_activity_logs'
    cleanup(() =>
      db.connection('owner').rawQuery(`${table} DROP CONSTRAINT IF EXISTS uji_log_gagal`)
    )
    await db
      .connection('owner')
      .rawQuery(
        `${table} ADD CONSTRAINT uji_log_gagal CHECK (action NOT LIKE 'data\\_review.%') NOT VALID`
      )
    for (const work of [
      () => decide(staff, id, decision),
      () => release(staff, id),
      () => stop(pemilik, id, 'Uji'),
      () => reopen(pemilik, id),
    ]) {
      await assert.rejects(work, /uji_log_gagal/)
    }
    const after = await db.connection('owner').from('data_review_units').where('id', id).first()
    assert.deepEqual(after, before)
    assert.lengthOf(await reviewsOf(id), 0)
    assert.lengthOf(await DataReviewRemark.query(owner()), 0)
  })
})

test.group('Data review | packages of schools', (group) => {
  group.each.setup(clean)
  group.each.setup(async () => {
    await layerFixtures()
  })

  /** The package a data file made, under its real code. */
  async function packageFor(code: string, status: 'active' | 'draft', area = false) {
    const { id } = await createPackage({
      layer: area ? 'province' : 'national',
      ...(area ? { kind: 'official' as const, regionCode: '33' } : {}),
      status,
    })
    await db.connection('owner').from('layer_packages').where('id', id).update({ code })
    return id
  }
  const statusOf = async (id: number) => {
    const row = await db.connection('owner').from('layer_packages').where('id', id).first()
    return row.status as string
  }

  test('stopping takes an active package away and resuming gives it back; a draft stays (30)', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const approved = { owner_approved_at: new Date() }
    const cases = [
      { key: REGION, code: REGION_PACKAGE, area: true },
      { key: NATIONAL, code: NATIONAL_PACKAGE_CODE, area: false },
      { key: EXTRACURRICULARS, code: EXTRACURRICULAR_BASE_CODE, area: false },
    ]
    for (const { key, code, area } of cases) {
      const id = await createRealPortion(key, approved)
      const packageId = await packageFor(code, 'active', area)
      assert.isTrue(await inUse(pemilik, id))
      await stop(pemilik, id, 'Uji')
      assert.equal(await statusOf(packageId), 'draft')
      assert.equal(await valueOf(id, 'stoppedPackage'), code)
      await resume(pemilik, id)
      assert.equal(await statusOf(packageId), 'active')

      await db
        .connection('owner')
        .from('layer_packages')
        .where('id', packageId)
        .update({ status: 'draft' })
      assert.isFalse(await inUse(pemilik, id))
      await stop(pemilik, id, 'Uji')
      await resume(pemilik, id)
      assert.equal(await statusOf(packageId), 'draft')
      await db.connection('owner').from('layer_packages').where('id', packageId).delete()
    }
    const rows = await logs()
    const row = rows.find(({ action }) => action === 'data_review.stop')!
    assert.equal(row.changes.package, REGION_PACKAGE)
  })

  /** A second school year of national holidays, which shares the package; not in docs/data. */
  async function secondYear(id: number, fields: Record<string, unknown> = {}) {
    const units = () => db.connection('owner').from('data_review_units')
    const row = await units().where('id', id).first()
    delete row.id
    delete row.usable
    const path = 'calendar/national-holidays-2027-2028.json'
    await changeFiles((portions) => {
      const real = portions.get(NATIONAL) as FilePortion
      portions.set(`file:${path}`, { ...real, key: `file:${path}`, sourcePath: path })
    })
    const [copy] = await db
      .connection('owner')
      .table('data_review_units')
      .insert({ ...row, key: `file:${path}`, source_path: path, ...fields })
      .returning('id')
    return Number(copy.id)
  }
  const stopped = { stopped_at: new Date(), stopped_by_id: 1, stop_reason: 'Uji' }

  /** The round a sync starts for new content; the fingerprint stays, so the files match. */
  const newContent = (id: number) =>
    staffTransaction(async (trx) => {
      await startNewRound(trx, await lockUnit(trx, id), 'content_changed')
    })

  test('content nobody approved does not reach schools through "Pakai lagi"', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const id = await createRealPortion(REGION, { owner_approved_at: new Date() })
    const packageId = await packageFor(REGION_PACKAGE, 'active', true)
    await stop(pemilik, id, 'Uji')
    // As new content does: the stop stays, the approval goes.
    await DataReviewUnit.query(owner()).where('id', id).update({ owner_approved_at: null })
    await assertRefused(assert, resume(pemilik, id), 'not_approved')
    assert.equal(await statusOf(packageId), 'draft')
    const { can, blocked } = await detailPage(pemilik, id)
    assert.isFalse(can.resume)
    assert.include(blocked, 'not_approved')
    await ownerApprove(pemilik, id, await seen(id))
    await resume(pemilik, id)
    assert.equal(await statusOf(packageId), 'active')
  })

  test('a shared package waits for the other stop, not for one gone from the files', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const first = await createRealPortion(NATIONAL, { owner_approved_at: new Date() })
    const second = await secondYear(first, stopped)
    const packageId = await packageFor(NATIONAL_PACKAGE_CODE, 'active')
    await stop(pemilik, first, 'Uji')
    await resume(pemilik, first)
    assert.equal(await statusOf(packageId), 'draft')
    assert.equal(await valueOf(second, 'stoppedPackage'), NATIONAL_PACKAGE_CODE)
    await resume(pemilik, second)
    assert.equal(await statusOf(packageId), 'active')

    await stop(pemilik, first, 'Uji')
    await DataReviewUnit.query(owner())
      .where('id', second)
      .update({ ...stopped, missing_since: new Date() })
    await resume(pemilik, first)
    assert.equal(await statusOf(packageId), 'active')
    assert.isNull(await valueOf(second, 'stoppedPackage'))
  })

  test('new content since the stop leaves the package a draft; a reopened review does not (30)', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const id = await createRealPortion(REGION, { owner_approved_at: new Date() })
    const packageId = await packageFor(REGION_PACKAGE, 'active', true)
    await stop(pemilik, id, 'Uji')
    await reopen(pemilik, id)
    const same = await resume(pemilik, id)
    assert.equal(same.package, 'active')
    assert.equal(await statusOf(packageId), 'active')

    await stop(pemilik, id, 'Uji')
    await newContent(id)
    await ownerApprove(pemilik, id, await seen(id))
    const changed = await resume(pemilik, id)
    assert.equal(changed.package, 'draft')
    assert.isNull(changed.unit.stoppedAt)
    assert.isFalse(await valueOf(id, 'changedSinceStop'))
    assert.equal(await statusOf(packageId), 'draft')
    const rows = await logs()
    assert.deepInclude(rows.at(-1)!.changes, { package: REGION_PACKAGE, package_status: 'draft' })

    // The package was a draft, so the next stop takes nothing away.
    await stop(pemilik, id, 'Uji')
    const nothing = await resume(pemilik, id)
    assert.isNull(nothing.package)
  })

  test('a stop on content nobody approved yet leaves the package a draft (30)', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    // Corrected and synced, but not imported into the package.
    const id = await createRealPortion(REGION)
    const packageId = await packageFor(REGION_PACKAGE, 'active', true)
    await stop(pemilik, id, 'Uji')
    await ownerApprove(pemilik, id, await seen(id))
    const { package: result } = await resume(pemilik, id)
    assert.equal(result, 'draft')
    assert.equal(await statusOf(packageId), 'draft')

    // The same for another school year of the shared package.
    const first = await createRealPortion(NATIONAL, { owner_approved_at: new Date() })
    await secondYear(first, { owner_approved_at: null })
    const national = await packageFor(NATIONAL_PACKAGE_CODE, 'active')
    await stop(pemilik, first, 'Uji')
    const shared = await resume(pemilik, first)
    assert.equal(shared.package, 'draft')
    assert.equal(await statusOf(national), 'draft')
  })

  test('"Pakai lagi" waits until the portion follows the file', async ({ assert }) => {
    const pemilik = await person(['owner'])
    const id = await createRealPortion(REGION, {
      owner_approved_at: new Date(),
      fingerprint: 'c'.repeat(64),
      ...stopped,
      stopped_package: REGION_PACKAGE,
    })
    const packageId = await packageFor(REGION_PACKAGE, 'draft', true)
    await assertRefused(assert, resume(pemilik, id), 'out_of_sync')
    const { can, blocked } = await detailPage(pemilik, id)
    assert.isFalse(can.resume)
    assert.include(blocked, 'out_of_sync')
    assert.isNotNull(await valueOf(id, 'stoppedAt'))
    assert.equal(await statusOf(packageId), 'draft')
  })

  test('a shared package stays a draft whichever stop ends last, when one portion changed', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const first = await createRealPortion(NATIONAL, { owner_approved_at: new Date() })
    const second = await secondYear(first)
    const packageId = await packageFor(NATIONAL_PACKAGE_CODE, 'active')
    const activate = () =>
      db.connection('owner').from('layer_packages').where('id', packageId).update({
        status: 'active',
      })
    // The first holds the note of the package; the changed one ends its stop first or last.
    for (const [changed, order] of [
      [first, [first, second]],
      [second, [second, first]],
      [first, [second, first]],
      [second, [first, second]],
    ] as const) {
      await activate()
      await stop(pemilik, first, 'Uji')
      await stop(pemilik, second, 'Uji')
      await newContent(changed)
      await ownerApprove(pemilik, changed, await seen(changed))
      const [a, b] = [await resume(pemilik, order[0]), await resume(pemilik, order[1])]
      assert.equal(a.package, order[0] === first ? 'waiting' : null)
      assert.equal(b.package, 'draft')
      assert.equal(await statusOf(packageId), 'draft')
    }
    await activate()
    await stop(pemilik, first, 'Uji')
    await stop(pemilik, second, 'Uji')
    await resume(pemilik, first)
    const last = await resume(pemilik, second)
    assert.equal(last.package, 'active')
  })

  test('two people who end stops of one package do not lock each other out', async ({ assert }) => {
    const pemilik = await person(['owner'])
    const first = await createRealPortion(NATIONAL, { owner_approved_at: new Date(), ...stopped })
    const second = await secondYear(first)
    const row = (trx: any, id: number) => trx.from('data_review_units').where('id', id)
    let ended: Promise<unknown> | undefined
    await db.connection('owner').transaction(async (trx) => {
      await row(trx, first).forUpdate()
      ended = resume(pemilik, second)
      ended.catch(() => {})
      // Wait until the resume stands in the queue behind this transaction.
      for (let tries = 0; ; tries++) {
        const { rows } = await trx.rawQuery(
          `SELECT 1 FROM pg_stat_activity
            WHERE datname = current_database() AND pg_backend_pid() = ANY(pg_blocking_pids(pid))`
        )
        if (rows.length > 0) break
        if (tries > 200) throw new Error('The resume does not wait for the first portion')
        await new Promise((resolve) => setTimeout(resolve, 20))
      }
      // It holds nothing yet, so whoever has the first row can take the second.
      const [free] = await row(trx, second).forUpdate().noWait()
      assert.equal(Number(free.id), second)
    })
    await ended
    assert.isNull(await valueOf(second, 'stoppedAt'))
    assert.isNotNull(await valueOf(first, 'stoppedAt'))
  })

  test('a package that another one replaced stays off, and so does the stop', async ({
    assert,
  }) => {
    const pemilik = await person(['owner'])
    const id = await createRealPortion(REGION, { owner_approved_at: new Date() })
    const packageId = await packageFor(REGION_PACKAGE, 'active', true)
    await stop(pemilik, id, 'Uji')
    await createPackage({ layer: 'province', kind: 'official', regionCode: '33' })
    await assertRefused(assert, resume(pemilik, id), 'package_conflict')
    const unit = await unitOf(id)
    assert.isNotNull(unit.stoppedAt)
    assert.equal(unit.stoppedPackage, REGION_PACKAGE)
    assert.equal(await statusOf(packageId), 'draft')
  })
})

test.group('Data review | waiting work and rights', (group) => {
  group.each.setup(clean)

  test('counts what waits for each role (§7.5)', async ({ assert }) => {
    const approved = { owner_approved_at: new Date() }
    const mtk = await createRealPortion(MTK_A, approved)
    const fikih = await createRealPortion(FIK_A)
    await createRealPortion(BIG_SD)
    await createRealPortion(FACET, { missing_since: new Date() })
    const staff = await person(['validator'], { levels: ['sd'] })
    await review(staff, mtk, reject)
    await review(staff, fikih, askFix)
    await claim(staff, mtk)

    const counts = async (who: Awaited<ReturnType<typeof person>>) => {
      const work = await waitingWork(who)
      return work.map(({ key, count, urgent }) => [key, count, urgent])
    }
    assert.deepEqual(await counts(await person(['owner'])), [
      ['rejected_in_use', 1, true],
      ['first_approval', 2, false],
    ])
    assert.deepEqual(await waitingWork(staff), [
      { key: 'first_approval', count: 2, urgent: false },
      { key: 'validator_review', count: 1, urgent: false, ownScope: 1 },
      { key: 'held_by_you', count: 1, urgent: false },
    ])
    // The fix request and the rejection.
    assert.deepEqual(await counts(await person(['admin'])), [['to_fix', 2, false]])
    assert.deepEqual(await counts(await person(['content'])), [['to_fix', 2, false]])
    assert.deepEqual(await waitingWork(await person(['curriculum'])), [])
    assert.deepEqual(await waitingWork(await person(['support'])), [])
  })

  test('the console home counts versions that can be published, and no sign-offs (D-703)', async ({
    assert,
  }) => {
    const curator = await person(['curriculum'])
    const count = async () => {
      const items = await attentionFor(curator)
      return items.find(({ key }) => key === 'curriculum_publish')?.count
    }
    const id = await createRealPortion(MTK_A, {}, 'draft')
    await onlyPortions(MTK_A)
    assert.equal(await count(), 0)
    await DataReviewUnit.query(owner()).where('id', id).update({ owner_approved_at: new Date() })
    // Approved, but nothing is imported into the versions.
    assert.equal(await count(), 0)
    const { versionCode, versionCodes } = await unitOf(id)
    const versions = () => db.connection('owner').from('curriculum_versions')
    await versions().update({ meta: JSON.stringify({ files: { 'uji.json': { sha256: 'x' } } }) })
    // Imported from a file that is not one of the data files.
    assert.equal(await count(), 0)
    await knowFiles(versionCodes)
    assert.equal(await count(), versionCodes.length)
    // JP rows its file no longer lists (D-229).
    const structures = () => versions().where('kind', 'structure')
    const keep = (rows: number) =>
      structures().update({
        meta: JSON.stringify({ files: { 'uji.json': { sha256: 'x' } }, kept_allocations: rows }),
      })
    const kept = await keep(1)
    assert.isAbove(Number(kept), 0)
    assert.equal(await count(), versionCodes.length - Number(kept))
    await keep(0)
    const other = versionCodes.find((code) => code !== versionCode)!
    const { id: otherId } = await versions().where('code', other).first()
    await versions().where('code', versionCode!).update({ supersedes_id: otherId })
    assert.equal(await count(), versionCodes.length - 1)
    await versions().where('code', other).update({ status: 'active', published_at: new Date() })
    assert.equal(await count(), versionCodes.length - 1)

    const validator = await attentionFor(await person(['validator']))
    assert.isUndefined(validator.find(({ key }) => key === 'curriculum_signoff'))
  })

  test('the app role has no right, staff cannot change verdicts (40)', async ({ assert }) => {
    const id = await createRealPortion(MTK_A)
    await review(await person(['validator']), id, askFix)
    for (const table of ['data_review_units', 'data_reviews', 'data_review_remarks']) {
      await assert.rejects(() => db.connection('pg').from(table).select('id'), /permission denied/)
      await staffReadTransaction(async (trx) => {
        assert.isNotEmpty(await trx.from(table).select('id'))
      })
    }
    for (const table of ['data_reviews', 'data_review_remarks']) {
      await assert.rejects(
        () => staffTransaction((trx) => trx.from(table).update({ id: 1 })),
        /permission denied/
      )
      await assert.rejects(
        () => staffTransaction((trx) => trx.from(table).delete()),
        /permission denied/
      )
    }
  })
})
