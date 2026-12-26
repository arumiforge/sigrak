import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import limiter from '@adonisjs/limiter/services/main'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { loadStaffAccess } from '#staff/access'
import { powerMatrix } from '#staff/power_matrix'
import { STAFF_ROLES, type StaffRole } from '#staff/roles'
import { withOwnerConnection } from '#tenancy/owner_connection'
import { createSchool, createStaff, visit } from '#tests/helpers'
import {
  cookieOf,
  guest,
  inertiaPage,
  postForm,
  signIn,
  signInMember,
  type Session,
} from '#tests/accounts'
import DataReview from '../../../app/curriculum/models/data_review.js'
import DataReviewUnit from '../../../app/curriculum/models/data_review_unit.js'
import { claim } from '../../../app/curriculum/data_review/decisions.js'
import { syncDataReview } from '../../../app/curriculum/data_review/sync.js'
import { NATIONAL_PACKAGE_CODE } from '#calendar/data_files'
import { createPackage, layerFixtures } from '#tests/layers'
import { createRealPortion } from './data_review_fixtures.js'

/**
 * The data review over HTTP (RS-62 §6, §12, §15): every role on every
 * route, guests and school users, ids that do not exist, the filters
 * and the props of both pages. Numbers in test names refer to
 * docs/drafts/data-validation-flow.md §18.
 */

const MTK_A = 'curriculum:SIGRAK-SD-2026-R1:MTK:A'
const FIK_A = 'curriculum:SIGRAK-MI-2026-R1:FIK:A'
const FACET = 'file:taxonomy/facet-a-policy.json'
const NATIONAL = 'file:calendar/national-holidays-2026-2027.json'
const LIST = '/tinjauan-data'
const FULL = {
  'checklist[cp_official]': 'ok',
  'checklist[tp_covers_cp]': 'ok',
  'checklist[atp_and_jp]': 'ok',
  'checklist[focus_linked]': 'ok',
  'checklist[issues_resolved]': 'ok',
  'checklist[sources_noted]': 'ok',
}

const owner = () => ({ client: db.connection('owner') })
const unitOf = (id: number) => DataReviewUnit.query(owner()).where('id', id).firstOrFail()
const valueOf = async <K extends keyof DataReviewUnit>(id: number, name: K) => {
  const unit = await unitOf(id)
  return unit[name]
}

/** The right each route needs, and the roles of §6 that have it. */
const RIGHTS = {
  view: ['owner', 'admin', 'validator', 'content', 'curriculum'],
  decide: ['validator'],
  release: ['owner', 'admin', 'validator'],
  owner: ['owner'],
} satisfies Record<string, StaffRole[]>
const ACTIONS: Record<string, keyof typeof RIGHTS> = {
  'mulai': 'decide',
  'lepas': 'release',
  'putuskan': 'decide',
  'setujui-pemilik': 'owner',
  'hentikan': 'owner',
  'pakai-lagi': 'owner',
  'tunggu-perbaikan': 'owner',
  'buka-lagi': 'owner',
}

const get = (client: ApiClient, session: Session, path: string) =>
  visit(client, 'admin', path, cookieOf(session)).redirects(0)

async function jsonAt(client: ApiClient, session: Session, path: string) {
  const response = await get(client, session, path)
  return response.body()
}

async function signedIn(client: ApiClient, roles: StaffRole[], scope = {}) {
  const staff = await createStaff(roles, scope)
  await loadStaffAccess(staff)
  return { staff, session: await signIn(client, 'admin', staff.email) }
}

test.group('Data review | console', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))
  group.each.timeout(60_000)

  test('every role meets exactly the rights of §6 (41)', async ({ client, assert }) => {
    const id = await createRealPortion(MTK_A)
    for (const role of STAFF_ROLES) {
      const { session } = await signedIn(client, [role])
      const may = (right: keyof typeof RIGHTS) => (RIGHTS[right] as StaffRole[]).includes(role)
      for (const path of [LIST, `${LIST}/${id}`]) {
        const response = await get(client, session, path)
        assert.equal(response.status(), may('view') ? 200 : 403, `${role} GET ${path}`)
      }
      for (const [action, right] of Object.entries(ACTIONS)) {
        const path = `${LIST}/${id}/${action}`
        const { response } = await postForm(client, session, path, {}, '/')
        assert.equal(response.status(), may(right) ? 302 : 403, `${role} POST ${path}`)
      }
      // Without the right an id that does not exist is not revealed.
      const unknown = await get(client, session, `${LIST}/999999`)
      assert.equal(unknown.status(), may('view') ? 404 : 403, `${role} GET unknown`)
    }
  })

  test('ids that do not exist are a 404 for who may act (41)', async ({ client, assert }) => {
    const round = { round: 1, fingerprint: 'a'.repeat(64) }
    const bodies: Record<string, Record<string, string | number>> = {
      'putuskan': { ...round, verdict: 'approved', ...FULL },
      'setujui-pemilik': round,
      'hentikan': { reason: 'Uji' },
    }
    const people = {
      owner: await signedIn(client, ['owner']),
      validator: await signedIn(client, ['validator']),
    }
    for (const id of ['999999', '99999999999999999999']) {
      const page = await get(client, people.owner.session, `${LIST}/${id}`)
      assert.equal(page.status(), 404)
      for (const [action, right] of Object.entries(ACTIONS)) {
        const { session } = right === 'decide' ? people.validator : people.owner
        const path = `${LIST}/${id}/${action}`
        const { response } = await postForm(client, session, path, bodies[action] ?? {}, '/')
        assert.equal(response.status(), 404, path)
      }
    }
    const words = await get(client, people.owner.session, `${LIST}/mulai`)
    assert.equal(words.status(), 404)
  })

  test('guests and school users only reach the login page (41)', async ({ client, assert }) => {
    const id = await createRealPortion(MTK_A)
    const member = await signInMember(client, await createSchool('SD Uji'), 'principal')
    const sessions = [
      await guest(client, 'admin'),
      // A school session means nothing on the console, under either cookie name.
      { area: 'admin' as const, sessionId: member.sessionId },
    ]
    for (const session of sessions) {
      for (const path of [LIST, `${LIST}/${id}`]) {
        const response = await get(client, session, path)
        assert.equal(response.status(), 302)
        assert.include(response.header('location'), '/masuk')
      }
      for (const action of Object.keys(ACTIONS)) {
        const path = `${LIST}/${id}/${action}`
        const { response } = await postForm(client, session, path, {}, '/masuk')
        assert.equal(response.status(), 302, path)
        assert.include(response.header('location'), '/masuk')
      }
    }
    const unit = await unitOf(id)
    assert.isNull(unit.claimedById)
    assert.isNull(unit.stoppedAt)
    assert.equal(unit.round, 1)
  })

  test('the matrix may give decide to Admin, never to Pemilik (25, 42)', async ({
    client,
    assert,
  }) => {
    const id = await createRealPortion(MTK_A)
    const now = new Date()
    await db.connection('owner').from('role_powers').delete()
    await db
      .connection('owner')
      .table('role_powers')
      .multiInsert(
        // The database takes no row for Pemilik: that column of the matrix is fixed.
        ['data_review.view', 'data_review.decide', 'data_review.release'].map((ability) => ({
          role: 'admin',
          ability,
          granted: true,
          created_at: now,
          updated_at: now,
        }))
      )
    try {
      await powerMatrix.reload()
      const pemilik = await signedIn(client, ['owner', 'validator'])
      const denied = await postForm(client, pemilik.session, `${LIST}/${id}/mulai`, {}, '/')
      assert.equal(denied.response.status(), 403)

      const admin = await signedIn(client, ['admin'])
      const taken = await postForm(client, admin.session, `${LIST}/${id}/mulai`, {}, '/')
      assert.equal(taken.response.status(), 302)
      assert.equal(await valueOf(id, 'claimedById'), admin.staff.id)
      const { round, fingerprint } = await unitOf(id)
      const path = `${LIST}/${id}/setujui-pemilik`
      const owns = await postForm(client, taken.session, path, { round, fingerprint }, '/')
      assert.equal(owns.response.status(), 403)
    } finally {
      powerMatrix.reset()
    }
  })

  test('Peran shows the three cells of Tinjauan data (42)', async ({ client, assert }) => {
    powerMatrix.reset()
    await db.connection('owner').from('role_powers').delete()
    await powerMatrix.reload()
    const { session } = await signedIn(client, ['owner'])
    const page = await inertiaPage(client, session, '/peran')
    const { groups } = page.body().props as {
      groups: {
        group: string
        abilities: { ability: string; cells: Record<StaffRole, { granted: boolean }> }[]
      }[]
    }
    const { abilities } = groups.find((row) => row.group === 'data_review')!
    const holders = Object.fromEntries(
      abilities.map(({ ability, cells }) => [
        ability,
        STAFF_ROLES.filter((role) => cells[role].granted).sort(),
      ])
    )
    assert.deepEqual(holders, {
      'data_review.view': [...RIGHTS.view].sort(),
      'data_review.decide': ['validator'],
      'data_review.release': ['admin', 'owner'],
    })
  })

  test('a decision over HTTP is saved and answered in plain words', async ({ client, assert }) => {
    const id = await createRealPortion(MTK_A)
    const { staff, session } = await signedIn(client, ['validator'])
    const page = `${LIST}/${id}`
    const { fingerprint } = await unitOf(id)
    const body = { round: 1, fingerprint, verdict: 'approved', ...FULL }

    const early = await postForm(client, session, `${page}/putuskan`, body, '/')
    assert.equal(early.response.header('location'), page)
    const told = await inertiaPage(client, early.session, '/')
    assert.equal(told.body().flash?.error, 'Tekan Mulai tinjau sebelum memutuskan.')

    const taken = await postForm(client, early.session, `${page}/mulai`, {}, '/')
    // Over the limits of §10.3: refused as a form, before the service.
    const long = { 'remarks[0][part]': '*', 'remarks[0][reason]': 'a'.repeat(2001) }
    const many = Object.fromEntries(
      Array.from({ length: 51 }, (_, index) => [
        [`remarks[${index}][part]`, '*'],
        [`remarks[${index}][reason]`, 'Uji'],
      ]).flat()
    )
    for (const remarks of [long, many]) {
      const wrong = { round: 1, fingerprint, verdict: 'rejected', ...remarks }
      await postForm(client, taken.session, `${page}/putuskan`, wrong, '/')
    }
    assert.lengthOf(await DataReview.query(owner()), 0)

    const done = await postForm(client, taken.session, `${page}/putuskan`, body, '/')
    assert.equal(done.response.header('location'), page)
    const [review] = await DataReview.query(owner())
    assert.equal(review.staffUserId, staff.id)
    assert.isTrue(await valueOf(id, 'usable'))
    const saved = await inertiaPage(client, done.session, '/')
    assert.equal(saved.body().flash?.success, 'Persetujuan Anda disimpan.')
  })

  test('"Pakai lagi" says what became of the package (30)', async ({ client, assert }) => {
    await layerFixtures()
    const { session } = await signedIn(client, ['owner'])
    const stopped = {
      owner_approved_at: new Date(),
      stopped_at: new Date(),
      stopped_by_id: 1,
      stop_reason: 'Uji',
    }
    const id = await createRealPortion(NATIONAL, stopped)
    const { id: packageId } = await createPackage({ layer: 'national', status: 'draft' })
    const table = (name: string) => db.connection('owner').from(name)
    await table('layer_packages').where('id', packageId).update({ code: NATIONAL_PACKAGE_CODE })
    const row = await table('data_review_units').where('id', id).first()
    delete row.id
    delete row.usable
    const path = 'calendar/national-holidays-2027-2028.json'
    await db
      .connection('owner')
      .table('data_review_units')
      .insert({ ...row, key: `file:${path}`, source_path: path })

    let current = session
    const resumed = async (fields: Record<string, unknown>) => {
      await table('data_review_units')
        .where('id', id)
        .update({ ...stopped, ...fields })
      const { session: next } = await postForm(client, current, `${LIST}/${id}/pakai-lagi`, {}, '/')
      const page = await inertiaPage(client, next, '/')
      current = next
      return page.body().flash?.success as string
    }
    const code = { stopped_package: NATIONAL_PACKAGE_CODE }
    assert.include(await resumed(code), 'setelah penghentian bagian lain')
    await table('data_review_units').where('source_path', path).delete()
    const draft = await resumed({ ...code, changed_since_stop: true })
    assert.include(draft, 'masih harus diimpor, lalu diaktifkan di halamannya')
    assert.include(await resumed(code), 'Sekolah bisa memakai data ini lagi.')
    assert.include(await resumed({}), 'selama sudah disetujui')
  })

  test('both pages answer exactly the props of §15', async ({ client, assert }) => {
    const id = await createRealPortion(MTK_A)
    const { staff, session } = await signedIn(client, ['validator'])
    await claim(staff, id)
    const list = await jsonAt(client, session, LIST)
    assert.sameMembers(Object.keys(list), ['units', 'counts', 'filters', 'pagination', 'can'])
    assert.deepEqual(list.can, { decide: true, release: false, owner: false })
    assert.deepInclude(list.units[0].holder, { name: staff.name, you: true })

    const detail = await jsonAt(client, session, `${LIST}/${id}`)
    assert.sameMembers(Object.keys(detail), [
      'unit',
      'parts',
      'knownIssues',
      'checklist',
      'reviews',
      'versions',
      'needed',
      'can',
      'blocked',
    ])
    assert.isNotEmpty(detail.parts)
    assert.sameMembers(Object.keys(detail.parts[0]), ['key', 'label', 'kind', 'content'])
    assert.deepEqual(detail.checklist[0], { key: 'cp_official', naAllowed: false })
    assert.isTrue(detail.versions.every((row: { status: string }) => row.status === 'active'))
    assert.deepInclude(detail.can, { claim: false, decide: true, release: true, stop: false })
    assert.equal(detail.needed, 1)

    const other = await signedIn(client, ['validator'])
    const seen = await jsonAt(client, other.session, `${LIST}/${id}`)
    assert.isFalse(Object.values(seen.can).some(Boolean))
    assert.deepEqual(seen.blocked, ['held_by_other'])
  })

  test('the list filters, pages and forgives odd values', async ({ client, assert }) => {
    const approved = { validator_approved_at: new Date() }
    const mtk = await createRealPortion(MTK_A, approved)
    const fikih = await createRealPortion(FIK_A)
    const facet = await createRealPortion(FACET, { missing_since: new Date() })
    const { staff, session } = await signedIn(client, ['validator'])
    await claim(staff, mtk)
    const idsAt = async (query: string) => {
      const response = await get(client, session, `${LIST}?${query}`)
      assert.equal(response.status(), 200, query)
      return (response.body().units as { id: number }[]).map((unit) => unit.id).sort()
    }
    assert.deepEqual(await idsAt(''), [fikih])
    assert.deepEqual(await idsAt('status=selesai'), [mtk])
    assert.deepEqual(await idsAt('status=semua'), [mtk, fikih, facet])
    assert.deepEqual(await idsAt('status=semua&jenis=taxonomy'), [facet])
    assert.deepEqual(await idsAt('status=semua&jenjang=mi&mapel=FIK'), [fikih])
    assert.deepEqual(await idsAt('status=semua&cari=mtk'), [mtk])
    assert.deepEqual(await idsAt('milik-saya=1'), [mtk])
    const odd = 'status=x&jenis=y&halaman=-3&cari[a]=1&jenjang[]=sd'
    assert.deepEqual(await idsAt(odd), [fikih])
    assert.deepEqual(await idsAt('status=semua&halaman=99'), [mtk, fikih, facet])
  })

  test('Log aktivitas shows the changes and the sync by name (43)', async ({ client, assert }) => {
    const id = await createRealPortion(MTK_A)
    const validator = await signedIn(client, ['validator'])
    await claim(validator.staff, id)
    await withOwnerConnection(() => syncDataReview())
    const { session } = await signedIn(client, ['owner'])
    const page = await inertiaPage(client, session, '/log-aktivitas')
    page.assertStatus(200)
    const shown = JSON.stringify(page.inertiaProps)
    assert.include(shown, 'Semua bagian data')
    assert.include(shown, await valueOf(id, 'title'))
  })
})
