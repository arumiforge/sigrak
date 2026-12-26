import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { HttpRequest } from '@adonisjs/core/http'
import type { ApiClient } from '@japa/api-client'
import type { DateTime } from 'luxon'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { sessionCookieNames } from '#config/session'
import type { EndReason } from '#models/enrollment'
import type School from '#models/school'
import Student from '#models/student'
import type { MovementKind } from '#models/student_movement'
import {
  cookieOf,
  createStaffWithRole,
  inertiaPage,
  postForm,
  signIn,
  type Session,
} from '#tests/accounts'
import { createSchool, PASSWORD, visit, type EmailUser } from '#tests/helpers'
import { asSchool, createMember } from '#tests/tenancy'
import User from '#models/user'
import { saveAcademicYear, today } from '../../../app/school_year/academic_years.js'
import type SchoolClass from '../../../app/school_year/models/school_class.js'
import { type MovementInput, prepareMovement } from '../../../app/students/movements.js'
import { MOVEMENT_WRITES_PER_HOUR } from '../../../app/students/throttle.js'
import { createClass, signInAs } from '../school_year/fixtures.js'

/**
 * Draf murid (RS-91 part c1, D-695…D-697) over HTTP: each route by role,
 * the school wall, the props of the pages, the filters of the list, and
 * what every action answers. The rules themselves are tested in
 * `movements.spec.ts`.
 */

const UNKNOWN = '01890000-0000-7000-8000-000000000000'
const NOTE = 'Catatan operator yang rahasia'
const owner = () => db.connection('owner')
const iso = (date: DateTime) => date.toISODate()!
const day = (days: number) => iso(today().plus({ days }))
const t = (key: string, params: Record<string, string | number> = {}) =>
  i18nManager.locale('id').t(key, params)

function yearFrom(school: School, startsOn: DateTime) {
  return asSchool(school, () =>
    saveAcademicYear({
      startsOn,
      evenSemesterStartsOn: startsOn.plus({ months: 6 }),
      endsOn: startsOn.plus({ months: 11 }),
    })
  )
}

/** An enrolment as it stands, written past the services. */
async function enrolled(
  school: School,
  student: Student,
  schoolClass: SchoolClass,
  [from, until]: [string, string],
  endReason: EndReason | null = null,
  cancelledAt: Date | null = null
) {
  await owner().table('enrollments').insert({
    public_id: randomUUID(),
    school_id: school.id,
    student_id: student.id,
    class_id: schoolClass.id,
    started_on: from,
    ended_on: until,
    end_reason: endReason,
    cancelled_at: cancelledAt,
    created_at: new Date(),
    updated_at: new Date(),
  })
}

/**
 * A school whose year began two months ago, with 4A (its Wali kelas
 * signed in as `homeroom`) and 4B: Ani in 4A, Budi in 4B, Citra without
 * a class. The operator and the principal are two accounts.
 */
async function scene(client: ApiClient, name = 'SD Uji Draf') {
  const school = await createSchool(name)
  const startsOn = today().minus({ months: 2 })
  const year = await yearFrom(school, startsOn)
  const homeroom = await signInAs(client, school, 'teacher')
  const operator = await signInAs(client, school)
  const principal = await signInAs(client, school, 'principal')
  const classA = await createClass(school, year, { name: '4A', homeroomTeacherId: homeroom.userId })
  const classB = await createClass(school, year, { name: '4B' })
  const pupil = (pupilName: string, nis: string) =>
    asSchool(school, () => Student.create({ name: pupilName, nis, gender: 'p' }))
  const ani = await pupil('Ani Wulandari', 'A-1')
  const budi = await pupil('Budi Santoso', 'B-1')
  const citra = await pupil('Citra Lestari', 'C-1')
  const whole: [string, string] = [iso(startsOn), iso(year.endsOn)]
  await enrolled(school, ani, classA, whole)
  await enrolled(school, budi, classB, whole)
  const prepare = (student: Student, kind: MovementKind, input: Partial<MovementInput> = {}) =>
    asSchool(
      school,
      () => prepareMovement(student.publicId, { kind, submit: true, ...input }),
      operator.userId
    )
  const moveToB = (more: Partial<MovementInput> = {}) =>
    prepare(ani, 'move', { class: classB.publicId, effectiveOn: today(), note: NOTE, ...more })
  return {
    school,
    year,
    whole,
    homeroom,
    operator,
    principal,
    classA,
    classB,
    pupil,
    ani,
    budi,
    citra,
    prepare,
    moveToB,
  }
}

type Scene = Awaited<ReturnType<typeof scene>>

const post = (
  client: ApiClient,
  session: Session,
  path: string,
  data: Record<string, string | number> = {}
) => postForm(client, session, path, data, '/akun')

/** Follows a refused or finished action: where it went, and what that page says. */
async function outcome(client: ApiClient, session: Session, path: string, data = {}) {
  const { response } = await post(client, session, path, data)
  response.assertStatus(302)
  const location = response.header('location') as string
  const page = await inertiaPage(client, session, location)
  const { flash = {} } = page.body()
  return {
    location,
    status: page.status(),
    success: flash.success as string | undefined,
    error: flash.error as string | undefined,
    errors: (page.body().props?.errors ?? {}) as Record<string, string>,
  }
}

const movementRow = (publicId: string) =>
  owner().from('student_movements').where('public_id', publicId).first()

const currentClass = async (student: Student) => {
  const row = await owner()
    .from('enrollments')
    .join('classes', 'classes.id', 'enrollments.class_id')
    .where('student_id', student.id)
    .whereNull('cancelled_at')
    .where('started_on', '<=', day(0))
    .where('ended_on', '>=', day(0))
    .select('classes.name')
    .first()
  return (row?.name as string | undefined) ?? null
}

/** Ends the school's principal account; a school has at most one active one. */
const endPrincipal = (school: School) =>
  owner()
    .from('school_memberships')
    .where({ school_id: school.id, role: 'principal' })
    .update({ status: 'ended', started_on: day(-1), ended_on: day(0) })

/** The page props without the shared texts, as text to search. */
function propsText(body: { props: Record<string, unknown> }) {
  const { messages, ...props } = body.props
  return JSON.stringify(props)
}

/** Every route about drafts, with the role that has the right. */
function routesOf(student: string, movement: string) {
  return [
    { method: 'get', path: '/murid/draf', roles: ['operator', 'principal'] },
    { method: 'get', path: `/murid/draf/${movement}`, roles: ['operator', 'principal'] },
    { method: 'get', path: `/murid/${student}/draf/buat?jenis=masuk`, roles: ['operator'] },
    { method: 'get', path: `/murid/draf/${movement}/ubah`, roles: ['operator'] },
    { method: 'post', path: `/murid/${student}/draf`, roles: ['operator'] },
    { method: 'post', path: `/murid/draf/${movement}`, roles: ['operator'] },
    { method: 'post', path: `/murid/draf/${movement}/hapus`, roles: ['operator'] },
    { method: 'post', path: `/murid/draf/${movement}/tetapkan`, roles: ['principal'] },
    { method: 'post', path: `/murid/draf/${movement}/kembalikan`, roles: ['principal'] },
  ] as const
}

async function statusOn(client: ApiClient, session: Session, method: 'get' | 'post', path: string) {
  if (method === 'get') return visit(client, 'app', path, cookieOf(session))
  const { response } = await post(client, session, path, { kind: 'enter', revision: 1 })
  return response
}

function setup(group: { each: { setup: (hook: () => Promise<() => Promise<void>>) => unknown } }) {
  group.each.setup(async () => {
    const cleanup = await testUtils.db('owner').truncate()
    await limiter.clear(['memory'])
    return cleanup
  })
}

test.group('Student movements | who may do what', (group) => {
  setup(group)
  group.each.timeout(60_000)

  test('each route refuses every role without the right with 403 and changes nothing', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const movement = await here.moveToB()
    const plain = await signInAs(client, here.school, 'teacher')
    const added = await User.findOrFail(plain.userId)
    for (const role of ['guru_piket', 'wakil_kepala', 'guru_bk'] as const) {
      await createMember(here.school, role, added as EmailUser)
    }
    // A pengawas: an approved assignment to the school, no membership in it.
    const supervisor = await User.create({
      name: 'Pengawas Uji',
      email: 'pengawas@uji.test',
      password: PASSWORD,
      nip: null,
    })
    await owner()
      .table('supervisor_assignments')
      .insert({
        school_id: here.school.id,
        user_id: supervisor.id,
        status: 'approved',
        started_on: day(0),
        decided_at: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
      })
    const readers: Record<string, Session> = {
      operator: here.operator,
      principal: here.principal,
      homeroom: here.homeroom,
      teacher: plain,
      supervisor: await signIn(client, 'app', supervisor.email),
    }
    // Ani's own class, so the Wali kelas may see the pupil but not the draft.
    for (const route of routesOf(here.ani.publicId, movement.publicId)) {
      for (const [reader, session] of Object.entries(readers)) {
        if ((route.roles as readonly string[]).includes(reader)) continue
        const response = await statusOn(client, session, route.method, route.path)
        assert.equal(response.status(), 403, `${reader} ${route.method} ${route.path}`)
        assert.notInclude(response.text(), NOTE)
        assert.notInclude(response.text(), here.ani.name)
      }
    }
    const row = await movementRow(movement.publicId)
    assert.deepInclude(row, { status: 'submitted', revision: 1 })
    assert.equal(await currentClass(here.ani), '4A')
  }).timeout(120_000)

  test('support staff and guests reach no draft', async ({ client }) => {
    const here = await scene(client)
    const movement = await here.moveToB()
    const support = await createStaffWithRole('support')
    const staff = await signIn(client, 'admin', support.email)
    for (const route of routesOf(here.ani.publicId, movement.publicId)) {
      if (route.method !== 'get') continue
      const onConsole = await visit(client, 'admin', route.path, cookieOf(staff))
      onConsole.assertStatus(404)
      const onApp = await visit(client, 'app', route.path, {
        name: sessionCookieNames.app,
        sessionId: staff.sessionId,
      })
      onApp.assertStatus(302)
      const guest = await visit(client, 'app', route.path)
      guest.assertStatus(302)
    }
  })

  test('an account with both roles acts by the active one and never applies its own draft', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    await endPrincipal(here.school)
    const first = await createMember(here.school, 'operator')
    const { user } = first
    const second = await createMember(here.school, 'principal', user)
    const as = async (role: 'operator' | 'principal', session: Session) => {
      const { membership } = role === 'operator' ? first : second
      const switched = await post(client, session, '/ganti-peran', {
        membership: membership.publicId,
      })
      switched.response.assertStatus(302)
      return switched.session
    }
    const signedIn = await signIn(client, 'app', user.email)
    const operator = await as('operator', signedIn)
    const own = await outcome(client, operator, `/murid/${here.citra.publicId}/draf`, {
      kind: 'enter',
      class: here.classA.publicId,
      effectiveOn: day(0),
      submit: 'true',
    })
    assert.equal(own.success, t('students.movements.submitted'))
    const refused = await post(client, operator, `${own.location}/tetapkan`, { revision: 1 })
    refused.response.assertStatus(403)

    const principal = await as('principal', operator)
    const page = await inertiaPage(client, principal, own.location)
    assert.deepEqual(page.body().props.can, {
      edit: false,
      remove: false,
      apply: false,
      return: true,
    })
    assert.equal(page.body().props.applyBlockedReason, 'own_draft')
    const removing = await post(client, principal, `${own.location}/hapus`, { revision: 1 })
    removing.response.assertStatus(403)
    const applying = await outcome(client, principal, `${own.location}/tetapkan`, { revision: 1 })
    assert.equal(applying.location, own.location)
    assert.equal(applying.error, t('students.errors.own_draft'))
    assert.isNull(await currentClass(here.citra))
  })

  test('a pupil or draft of another school answers as an unknown one on every route', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const other = await scene(client, 'SD Uji Lain')
    const foreign = await other.moveToB()
    const expected = routesOf(other.ani.publicId, foreign.publicId)
    const unknown = routesOf(UNKNOWN, UNKNOWN)
    for (const [index, route] of expected.entries()) {
      if (route.path === '/murid/draf') continue
      for (const role of route.roles) {
        const session = here[role]
        const theirs = await statusOn(client, session, route.method, route.path)
        const none = await statusOn(client, session, route.method, unknown[index].path)
        const label = `${role} ${route.method} ${route.path}`
        // *Tetapkan* goes to the list instead, since an applied deletion leaves no draft.
        const applies = route.path.endsWith('/tetapkan')
        assert.equal(theirs.status(), applies ? 302 : 404, label)
        assert.equal(none.status(), theirs.status(), label)
        if (applies) {
          assert.equal(theirs.header('location'), '/murid/draf')
          assert.equal(none.header('location'), '/murid/draf')
        }
        assert.notInclude(theirs.text(), NOTE)
      }
    }
    // Also with a `jenis` or `kind` that does not exist.
    const odd = await visit(
      client,
      'app',
      `/murid/${other.ani.publicId}/draf/buat?jenis=x`,
      cookieOf(here.operator)
    )
    odd.assertStatus(404)
    const { response } = await post(client, here.operator, `/murid/${other.ani.publicId}/draf`)
    response.assertStatus(404)

    const list = await inertiaPage(client, here.principal, '/murid/draf')
    assert.deepEqual(list.body().props.movements.data, [])
    assert.deepEqual(list.body().props.counts, { open: 0, submitted: 0 })
    assert.deepInclude(await movementRow(foreign.publicId), { status: 'submitted', revision: 1 })
  }).timeout(120_000)
})

test.group('Student movements | pages', (group) => {
  setup(group)
  group.each.timeout(60_000)

  test('the list: props, order, open and applied', async ({ client, assert }) => {
    const here = await scene(client)
    const move = await here.moveToB()
    const enter = await here.prepare(here.citra, 'enter', {
      class: here.classA.publicId,
      effectiveOn: today(),
      submit: false,
    })
    const page = await inertiaPage(client, here.principal, '/murid/draf')
    page.assertStatus(200)
    assert.equal(page.body().component, 'students/movements/index')
    const { props } = page.body()
    assert.deepEqual(props.filters, { status: 'open', page: 1 })
    assert.deepEqual(props.counts, { open: 2, submitted: 1 })
    assert.isFalse(props.canPrepare)
    assert.isTrue(props.canDecide)
    assert.isTrue(props.hasPrincipal)
    assert.deepEqual(props.movements.meta, { total: 2, page: 1, perPage: 50, lastPage: 1 })
    // Submitted first for the principal, though the other one is newer.
    const [first, second] = props.movements.data
    assert.match(first.updatedAt, /^\d{4}-\d{2}-\d{2}T/)
    assert.deepEqual(first, {
      publicId: move.publicId,
      kind: 'move',
      status: 'submitted',
      pupil: { publicId: here.ani.publicId, name: 'Ani Wulandari', nis: 'A-1' },
      fromClass: '4A',
      toClass: '4B',
      effectiveOn: day(0),
      reason: null,
      updatedAt: first.updatedAt,
    })
    assert.deepInclude(second, { publicId: enter.publicId, fromClass: null, toClass: '4A' })
    assert.notInclude(propsText(page.body()), NOTE)

    const forOperator = await inertiaPage(client, here.operator, '/murid/draf?halaman=9')
    assert.isTrue(forOperator.body().props.canPrepare)
    assert.isFalse(forOperator.body().props.canDecide)
    assert.equal(forOperator.body().props.movements.data[0].publicId, enter.publicId)
    assert.equal(forOperator.body().props.filters.page, 1)

    await post(client, here.principal, `/murid/draf/${move.publicId}/tetapkan`, { revision: 1 })
    const applied = await inertiaPage(client, here.operator, '/murid/draf?status=ditetapkan')
    assert.deepEqual(applied.body().props.filters, { status: 'applied', page: 1 })
    assert.deepEqual(applied.body().props.counts, { open: 1, submitted: 0 })
    assert.lengthOf(applied.body().props.movements.data, 1)
    // The class the pupil came from is still told after the move.
    assert.deepInclude(applied.body().props.movements.data[0], { fromClass: '4A', toClass: '4B' })

    await endPrincipal(here.school)
    const alone = await inertiaPage(client, here.operator, '/murid/draf')
    assert.isFalse(alone.body().props.hasPrincipal)
  })

  test('one draft: props for the operator and the principal, before and after', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const movement = await here.prepare(here.ani, 'leave', {
      effectiveOn: today().plus({ days: 3 }),
      reason: 'transferred_out',
      note: NOTE,
    })
    const path = `/murid/draf/${movement.publicId}`
    const page = await inertiaPage(client, here.operator, path)
    assert.equal(page.body().component, 'students/movements/show')
    const { props } = page.body()
    assert.deepEqual(props.movement, {
      publicId: movement.publicId,
      kind: 'leave',
      status: 'submitted',
      pupil: { publicId: here.ani.publicId, name: 'Ani Wulandari', nis: 'A-1' },
      fromClass: '4A',
      toClass: null,
      effectiveOn: day(3),
      reason: 'transferred_out',
      updatedAt: props.movement.updatedAt,
      revision: 1,
      note: NOTE,
      returnNote: null,
      submittedBy: 'Anggota Uji',
      submittedAt: props.movement.submittedAt,
      returnedAt: null,
      appliedBy: null,
      appliedAt: null,
      planned: null,
    })
    assert.isString(props.movement.submittedAt)
    assert.deepEqual(props.can, { edit: true, remove: true, apply: false, return: false })
    assert.isNull(props.applyBlockedReason)
    assert.isTrue(props.hasPrincipal)

    const waiting = await inertiaPage(client, here.principal, path)
    assert.deepEqual(waiting.body().props.can, {
      edit: false,
      remove: false,
      apply: false,
      return: true,
    })
    assert.equal(waiting.body().props.applyBlockedReason, 'not_yet')
    // *Tetapkan* has no form, so the date's error is a page error there.
    const early = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 1 })
    assert.equal(early.error, t('students.errors.leaving_in_future'))
    assert.deepEqual(early.errors, {})

    const saved = await outcome(client, here.operator, path, {
      effectiveOn: day(0),
      reason: 'left',
      submit: '1',
      revision: 1,
    })
    assert.equal(saved.location, path)
    const applied = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 2 })
    assert.equal(applied.success, t('students.movements.applied.leave'))
    for (const session of [here.operator, here.principal]) {
      const after = await inertiaPage(client, session, path)
      assert.deepInclude(after.body().props.movement, {
        status: 'applied',
        appliedBy: 'Anggota Uji',
        fromClass: '4A',
        note: null,
        planned: null,
      })
      assert.isString(after.body().props.movement.appliedAt)
      assert.deepEqual(after.body().props.can, {
        edit: false,
        remove: false,
        apply: false,
        return: false,
      })
    }
    const edit = await visit(client, 'app', `${path}/ubah`, cookieOf(here.operator))
    edit.assertStatus(302)
    edit.assertHeader('location', path)
  })

  test('an applied "Salah input" still names the class the pupil was in', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const movement = await here.prepare(here.budi, 'wrong_input')
    const path = `/murid/draf/${movement.publicId}`
    const fromClass = async () => {
      const page = await inertiaPage(client, here.principal, path)
      return page.body().props.movement.fromClass as string
    }
    assert.equal(await fromClass(), '4B')
    const done = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 1 })
    assert.equal(done.success, t('students.movements.applied.wrong_input'))
    assert.equal(await fromClass(), '4B')
  })

  test('the form: new for each kind, and a stored draft', async ({ client, assert }) => {
    const here = await scene(client)
    const next = await yearFrom(here.school, today().plus({ months: 10 }))
    const nextClass = await createClass(here.school, next, { name: '1A', grade: 1 })
    const over = await yearFrom(here.school, today().minus({ years: 2 }))
    await createClass(here.school, over, { name: '3A', grade: 3 })
    const [startsOn, endsOn] = here.whole
    const classes = [
      { publicId: here.classA.publicId, name: '4A', startsOn, endsOn },
      { publicId: here.classB.publicId, name: '4B', startsOn, endsOn },
      {
        publicId: nextClass.publicId,
        name: '1A',
        startsOn: iso(next.startsOn),
        endsOn: iso(next.endsOn),
      },
    ]
    // Ani's own class would always be refused, as would a year without an enrolment.
    const others = classes.filter((choice) => choice.name === '4B')
    const leaveReasons = ['transferred_out', 'left', 'deceased', 'other']
    const cases = [
      { pupil: here.citra, jenis: 'masuk', kind: 'enter', classes, reasons: [], on: day(0) },
      { pupil: here.ani, jenis: 'pindah', kind: 'move', classes: others, reasons: [], on: day(0) },
      {
        pupil: here.ani,
        jenis: 'keluar',
        kind: 'leave',
        classes: [],
        reasons: leaveReasons,
        on: day(0),
      },
      {
        pupil: here.ani,
        jenis: 'salah-input',
        kind: 'wrong_input',
        classes: [],
        reasons: [],
        on: null,
      },
      {
        pupil: here.citra,
        jenis: 'hapus',
        kind: 'delete',
        classes: [],
        reasons: ['never_placed'],
        on: null,
      },
    ]
    for (const row of cases) {
      const page = await inertiaPage(
        client,
        here.operator,
        `/murid/${row.pupil.publicId}/draf/buat?jenis=${row.jenis}`
      )
      page.assertStatus(200)
      assert.equal(page.body().component, 'students/movements/form')
      const { mode, kind, pupil, reasons, movement, defaults } = page.body().props
      assert.isNull(page.body().props.planned)
      assert.deepEqual(
        { mode, kind, pupil, classes: page.body().props.classes, reasons, movement, defaults },
        {
          mode: 'create',
          kind: row.kind as MovementKind,
          pupil: {
            publicId: row.pupil.publicId,
            name: row.pupil.name,
            nis: row.pupil.nis,
            className: row.pupil === here.ani ? '4A' : null,
          },
          classes: row.classes,
          reasons: row.reasons,
          movement: null,
          defaults: { effectiveOn: row.on },
        },
        row.jenis
      )
    }

    const stored = await here.moveToB({ submit: false })
    const edit = await inertiaPage(client, here.operator, `/murid/draf/${stored.publicId}/ubah`)
    assert.equal(edit.body().props.mode, 'edit')
    assert.deepEqual(edit.body().props.movement, {
      publicId: stored.publicId,
      revision: 1,
      class: here.classB.publicId,
      effectiveOn: day(0),
      reason: null,
      note: NOTE,
      returnNote: null,
      status: 'draft',
    })
  })

  test('leaving before the first day: the planned class, no date asked', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const [, until] = here.whole
    await enrolled(here.school, here.citra, here.classA, [day(-40), day(-20)], 'transferred_out')
    await enrolled(here.school, here.citra, here.classB, [day(4), until])
    const planned = { className: '4B', startsOn: day(4) }
    const pupil = `/murid/${here.citra.publicId}`
    const create = await inertiaPage(client, here.operator, `${pupil}/draf/buat?jenis=keluar`)
    create.assertStatus(200)
    assert.deepEqual(create.body().props.planned, planned)

    const saved = await outcome(client, here.operator, `${pupil}/draf`, {
      kind: 'leave',
      reason: 'left',
      submit: '1',
    })
    assert.equal(saved.success, t('students.movements.submitted'))
    const shown = async () => {
      const page = await inertiaPage(client, here.principal, saved.location)
      const { fromClass, effectiveOn, planned: start } = page.body().props.movement
      return { fromClass, effectiveOn, planned: start }
    }
    assert.deepEqual(await shown(), { fromClass: null, effectiveOn: day(0), planned })
    const edit = await inertiaPage(client, here.operator, `${saved.location}/ubah`)
    assert.deepEqual(edit.body().props.planned, planned)

    const applied = await outcome(client, here.principal, `${saved.location}/tetapkan`, {
      revision: 1,
    })
    assert.equal(applied.success, t('students.movements.applied.leave'))
    assert.deepEqual(await shown(), { fromClass: null, effectiveOn: day(0), planned: null })
  })

  test('an applied leaving keeps its class after "Salah input", and none before the first day', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const [, until] = here.whole
    await enrolled(here.school, here.citra, here.classB, [day(4), until])
    const apply = async (student: Student, kind: MovementKind, input = {}) => {
      const movement = await here.prepare(student, kind, input)
      const path = `/murid/draf/${movement.publicId}`
      const done = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 1 })
      assert.equal(done.success, t(`students.movements.applied.${kind}`))
      return path
    }
    const fromClass = async (path: string) => {
      const page = await inertiaPage(client, here.principal, path)
      return page.body().props.movement.fromClass as string | null
    }
    const started = await apply(here.ani, 'leave', { effectiveOn: today(), reason: 'left' })
    const planned = await apply(here.citra, 'leave', { reason: 'left' })
    assert.equal(await fromClass(started), '4A')
    assert.isNull(await fromClass(planned))

    // Citra came after all, from the very day of the leaving.
    await apply(here.citra, 'enter', { class: here.classA.publicId, effectiveOn: today() })
    assert.isNull(await fromClass(planned))
    for (const student of [here.ani, here.citra]) await apply(student, 'wrong_input')
    assert.equal(await fromClass(started), '4A')
    assert.isNull(await fromClass(planned))
  })

  test('moving offers only classes that can be saved, and the one a draft names', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const [, until] = here.whole
    const next = await yearFrom(here.school, today().plus({ months: 10 }))
    const nextA = await createClass(here.school, next, { name: '5A', grade: 5 })
    const nextB = await createClass(here.school, next, { name: '5B', grade: 5 })
    const nextYear: [string, string] = [iso(next.startsOn), iso(next.endsOn)]
    const offered = async (path: string) => {
      const page = await inertiaPage(client, here.operator, path)
      page.assertStatus(200)
      const { classes } = page.body().props as { classes: { publicId: string; name: string }[] }
      return classes.map((choice) => choice.name)
    }
    const create = (student: Student) => `/murid/${student.publicId}/draf/buat?jenis=pindah`

    assert.deepEqual(await offered(create(here.ani)), ['4B'])
    // Placed in next year's 5A already: that year's other class can be saved too.
    await enrolled(here.school, here.ani, nextA, nextYear)
    assert.deepEqual(await offered(create(here.ani)), ['4B', '5B'])
    const draft = await here.prepare(here.ani, 'move', {
      class: nextB.publicId,
      effectiveOn: next.endsOn,
      submit: false,
    })

    // That enrolment is gone: only the class the draft names stays.
    await owner()
      .from('enrollments')
      .where({ student_id: here.ani.id, class_id: nextA.id })
      .update({ cancelled_at: new Date() })
    assert.deepEqual(await offered(`/murid/draf/${draft.publicId}/ubah`), ['4B', '5B'])

    // Next year's ending is recorded already, so nothing there can be moved.
    await enrolled(here.school, here.budi, nextA, nextYear, 'retained')
    assert.deepEqual(await offered(create(here.budi)), ['4A'])

    // Moved before: the class of the earlier stay is a choice again.
    await enrolled(here.school, here.citra, here.classA, [day(-40), day(-11)], 'moved_class')
    await enrolled(here.school, here.citra, here.classB, [day(-10), until])
    assert.deepEqual(await offered(create(here.citra)), ['4A'])
  })

  test('a leaving stored before the first day suggests a day that is accepted once started', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const [, until] = here.whole
    await enrolled(here.school, here.citra, here.classB, [day(4), until])
    const draft = await here.prepare(here.citra, 'leave', { reason: 'left' })
    const path = `/murid/draf/${draft.publicId}`
    const storedDay = async (movementPath: string) => {
      const page = await inertiaPage(client, here.operator, `${movementPath}/ubah`)
      const { movement, planned } = page.body().props
      return { effectiveOn: movement.effectiveOn as string, planned }
    }
    // Five days later: the draft is five days old and the pupil started yesterday.
    await owner()
      .from('student_movements')
      .where('id', draft.id)
      .update({ effective_on: day(-5) })
    await owner()
      .from('enrollments')
      .where('student_id', here.citra.id)
      .update({ started_on: day(-1) })
    const shown = await storedDay(path)
    assert.deepEqual(shown, { effectiveOn: day(0), planned: null })
    const saved = await outcome(client, here.operator, path, {
      reason: 'left',
      effectiveOn: shown.effectiveOn,
      submit: '1',
      revision: 1,
    })
    assert.equal(saved.success, t('students.movements.submitted'))

    const ordinary = await here.prepare(here.ani, 'leave', {
      effectiveOn: today().minus({ days: 7 }),
      reason: 'left',
    })
    assert.deepEqual(await storedDay(`/murid/draf/${ordinary.publicId}`), {
      effectiveOn: day(-7),
      planned: null,
    })
  })

  test('between two years the leaving form suggests a last day that is accepted', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Libur')
    const operator = await signInAs(client, school)
    // More than a year apart, so the names of the years differ.
    const old = await yearFrom(school, today().minus({ years: 1, days: 3 }))
    const next = await yearFrom(school, today().plus({ days: 5 }))
    const pupil = await asSchool(school, () => Student.create({ name: 'Dewi', gender: 'p' }))
    const lastDay = iso(old.endsOn)
    assert.isBelow(old.endsOn.toMillis(), today().toMillis())
    const oldClass = await createClass(school, old, { name: '3A', grade: 3 })
    const nextClass = await createClass(school, next, { name: '4A' })
    await enrolled(school, pupil, oldClass, [iso(old.startsOn), lastDay], 'promoted')
    await enrolled(school, pupil, nextClass, [iso(next.startsOn), iso(next.endsOn)])

    const path = `/murid/${pupil.publicId}/draf`
    const form = await inertiaPage(client, operator, `${path}/buat?jenis=keluar`)
    form.assertStatus(200)
    const { defaults, planned } = form.body().props
    assert.isNull(planned)
    assert.deepEqual(defaults, { effectiveOn: lastDay })
    const saved = await outcome(client, operator, path, {
      kind: 'leave',
      reason: 'left',
      effectiveOn: defaults.effectiveOn,
      submit: '1',
    })
    assert.equal(saved.success, t('students.movements.submitted'))
  })

  test('a kind that is unknown or does not fit goes back to the pupil', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const pupil = `/murid/${here.ani.publicId}`
    const refused = async (query: string) => {
      const response = await visit(
        client,
        'app',
        `${pupil}/draf/buat${query}`,
        cookieOf(here.operator)
      )
      response.assertStatus(302)
      response.assertHeader('location', pupil)
      const page = await inertiaPage(client, here.operator, pupil)
      return page.body().flash.error as string
    }
    for (const query of ['', '?jenis=x', '?jenis=toString', '?jenis[]=pindah', '?jenis=masuk']) {
      assert.equal(await refused(query), t('students.errors.movement_not_possible'), query)
    }
    const unknown = await outcome(client, here.operator, `${pupil}/draf`, { kind: 'promote' })
    assert.equal(unknown.location, pupil)
    assert.equal(unknown.error, t('students.errors.movement_not_possible'))

    await here.moveToB()
    assert.equal(await refused('?jenis=keluar'), t('students.errors.movement_open'))
    const second = await outcome(client, here.operator, `${pupil}/draf`, { kind: 'wrong_input' })
    assert.equal(second.location, pupil)
    assert.equal(second.error, t('students.errors.movement_open'))
  })

  test('every page with pupil data encrypts the browser history', async ({
    client,
    assert,
    cleanup,
  }) => {
    // The test host is plain http, where history is not encrypted, so requests count as https.
    const original = Object.getOwnPropertyDescriptor(HttpRequest.prototype, 'secure')!
    Object.defineProperty(HttpRequest.prototype, 'secure', { ...original, value: () => true })
    cleanup(() => {
      Object.defineProperty(HttpRequest.prototype, 'secure', original)
    })
    const here = await scene(client)
    const movement = await here.moveToB()
    for (const path of [
      '/murid',
      `/murid/${here.ani.publicId}`,
      '/murid/draf',
      `/murid/draf/${movement.publicId}`,
      `/murid/draf/${movement.publicId}/ubah`,
      `/murid/${here.citra.publicId}/draf/buat?jenis=masuk`,
    ]) {
      const page = await inertiaPage(client, here.operator, path)
      page.assertStatus(200)
      assert.isTrue(page.body().encryptHistory, path)
    }
  })
})

test.group('Student movements | actions', (group) => {
  setup(group)
  group.each.timeout(60_000)

  test('saved, submitted, returned, corrected, applied; twice applies once', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const body = { kind: 'move', class: here.classB.publicId, effectiveOn: day(0), note: NOTE }
    const start = `/murid/${here.ani.publicId}/draf`
    const saved = await outcome(client, here.operator, start, { ...body, submit: 'false' })
    assert.match(saved.location, /^\/murid\/draf\/[0-9a-f-]{36}$/)
    assert.equal(saved.success, t('students.movements.saved'))
    const path = saved.location
    const publicId = path.split('/').at(-1)!

    const unsent = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 1 })
    assert.equal(unsent.error, t('students.errors.movement_not_submitted'))
    const sent = await outcome(client, here.operator, path, { ...body, submit: '1', revision: 1 })
    assert.equal(sent.success, t('students.movements.submitted'))

    for (const note of ['', '   ']) {
      const refused = await outcome(client, here.principal, `${path}/kembalikan`, {
        revision: 2,
        note,
      })
      assert.equal(refused.location, path)
      assert.deepEqual(refused.errors, { note: t('students.errors.note_required') })
    }
    const returned = await outcome(client, here.principal, `${path}/kembalikan`, {
      revision: 2,
      note: 'Periksa tanggalnya',
    })
    assert.equal(returned.success, t('students.movements.returned'))
    const edit = await inertiaPage(client, here.operator, `${path}/ubah`)
    assert.deepInclude(edit.body().props.movement, {
      status: 'returned',
      returnNote: 'Periksa tanggalnya',
      revision: 3,
    })

    // A page opened before the return cannot write: the draft is shown again.
    const stale = await outcome(client, here.operator, path, { ...body, submit: '1', revision: 2 })
    assert.equal(stale.location, path)
    assert.equal(stale.error, t('students.errors.movement_changed'))
    await outcome(client, here.operator, path, { ...body, submit: '1', revision: 3 })
    for (const revision of ['', 'x', -1, 3]) {
      const old = await outcome(client, here.principal, `${path}/tetapkan`, { revision })
      assert.equal(old.error, t('students.errors.movement_changed'), String(revision))
    }
    assert.equal(await currentClass(here.ani), '4A')

    const applied = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 4 })
    assert.equal(applied.location, path)
    assert.equal(applied.success, t('students.movements.applied.move'))
    const again = await outcome(client, here.principal, `${path}/tetapkan`, { revision: 4 })
    assert.equal(again.location, path)
    assert.equal(again.success, t('students.movements.applied.already'))
    assert.equal(await currentClass(here.ani), '4B')
    const rows = await owner().from('enrollments').where('student_id', here.ani.id)
    assert.lengthOf(rows, 2)

    for (const action of ['', '/hapus']) {
      const late = await outcome(client, here.operator, `${path}${action}`, {
        ...body,
        revision: 4,
      })
      assert.equal(late.location, path)
      assert.equal(late.error, t('students.errors.movement_applied'))
    }
    const row = await movementRow(publicId)
    assert.equal(row.status, 'applied')
  })

  test('two presses at once apply once', async ({ client, assert }) => {
    const here = await scene(client)
    const movement = await here.moveToB()
    const path = `/murid/draf/${movement.publicId}`
    const presses = await Promise.all(
      [1, 2].map(() => post(client, here.principal, `${path}/tetapkan`, { revision: 1 }))
    )
    for (const { response } of presses) {
      response.assertStatus(302)
      response.assertHeader('location', path)
    }
    const rows = await owner().from('enrollments').where('student_id', here.ani.id)
    assert.lengthOf(rows, 2)
    assert.equal(await currentClass(here.ani), '4B')
  })

  test('refused input comes back on its field, without what was typed', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const start = `/murid/${here.citra.publicId}/draf`
    const form = `${start}/buat?jenis=masuk`
    const enter = { kind: 'enter', class: here.classA.publicId, effectiveOn: day(0) }
    const cases: [Record<string, string>, string, string, Record<string, number>?][] = [
      [{ class: '' }, 'class', 'class_required'],
      [{ class: 'x' }, 'class', 'class_not_found'],
      [{ class: UNKNOWN }, 'class', 'class_not_found'],
      [{ effectiveOn: '' }, 'effectiveOn', 'date_required'],
      [{ effectiveOn: '31/01/2026' }, 'effectiveOn', 'date_required'],
      [{ effectiveOn: '2026-02-30' }, 'effectiveOn', 'date_required'],
      [{ effectiveOn: day(-400) }, 'effectiveOn', 'outside_school_year'],
      [{ note: 'x'.repeat(501) }, 'note', 'note_too_long', { max: 500 }],
    ]
    for (const [change, field, reason, params] of cases) {
      const result = await outcome(client, here.operator, start, { ...enter, ...change })
      assert.equal(result.location, form, reason)
      assert.equal(result.status, 200)
      assert.deepEqual(result.errors, { [field]: t(`students.errors.${reason}`, params) })
    }
    const leaving = await outcome(client, here.operator, `/murid/${here.ani.publicId}/draf`, {
      kind: 'leave',
      effectiveOn: day(0),
      reason: 'graduated',
      note: NOTE,
    })
    assert.deepEqual(leaving.errors, { reason: t('students.errors.reason_required') })
    assert.lengthOf(await owner().from('student_movements'), 0)

    // The rule's own text survives the way back past the form.
    const placed = await outcome(client, here.operator, `/murid/${here.ani.publicId}/draf`, enter)
    assert.match(placed.location, /jenis=masuk$/)
    const pupil = await inertiaPage(client, here.operator, `/murid/${here.ani.publicId}`)
    assert.equal(pupil.body().flash.error, t('students.errors.already_placed'))

    // The same on a stored draft.
    const stored = await here.prepare(here.citra, 'enter', {
      class: here.classA.publicId,
      effectiveOn: today(),
    })
    const path = `/murid/draf/${stored.publicId}`
    const edited = await outcome(client, here.operator, path, { ...enter, class: '', revision: 1 })
    assert.equal(edited.location, `${path}/ubah`)
    assert.deepEqual(edited.errors, { class: t('students.errors.class_required') })
  })

  test('the operator removes a draft; an old revision is refused', async ({ client, assert }) => {
    const here = await scene(client)
    const movement = await here.moveToB()
    const path = `/murid/draf/${movement.publicId}`
    const old = await outcome(client, here.operator, `${path}/hapus`, { revision: 7 })
    assert.equal(old.location, path)
    assert.equal(old.error, t('students.errors.movement_changed'))
    const removed = await outcome(client, here.operator, `${path}/hapus`, { revision: 1 })
    assert.equal(removed.location, '/murid/draf')
    assert.equal(removed.success, t('students.movements.removed'))
    assert.isNull(await movementRow(movement.publicId))
    assert.equal(await currentClass(here.ani), '4A')
  })

  test('an applied deletion goes to the list, as does a second press', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const movement = await here.prepare(here.citra, 'delete', { reason: 'never_placed' })
    const apply = `/murid/draf/${movement.publicId}/tetapkan`
    const done = await outcome(client, here.principal, apply, { revision: 1 })
    assert.equal(done.location, '/murid/draf')
    assert.equal(done.success, t('students.movements.applied.delete'))
    assert.notInclude(done.success!, here.citra.name)
    const again = await outcome(client, here.principal, apply, { revision: 1 })
    assert.equal(again.location, '/murid/draf')
    const none = await outcome(client, here.principal, `/murid/draf/${UNKNOWN}/tetapkan`)
    assert.deepEqual(again, none)
    assert.equal(again.error, t('students.movements.gone'))
    assert.isNull(await owner().from('students').where('id', here.citra.id).first())
    const page = await visit(
      client,
      'app',
      `/murid/${here.citra.publicId}`,
      cookieOf(here.principal)
    )
    page.assertStatus(404)
  })

  test('writes are limited per account in an hour', async ({ client, assert }) => {
    const here = await scene(client)
    const movement = await here.moveToB()
    // The limiter puts the throttle's name before its key.
    const key = `student_movements_student_movements_web_${here.operator.userId}`
    await limiter
      .use({ requests: MOVEMENT_WRITES_PER_HOUR, duration: '1 hour' })
      .set(key, MOVEMENT_WRITES_PER_HOUR, '1 hour')
    const { response } = await post(
      client,
      here.operator,
      `/murid/draf/${movement.publicId}/hapus`,
      { revision: 1 }
    )
    response.assertStatus(302)
    assert.isNotNull(await movementRow(movement.publicId))
    const page = await inertiaPage(client, here.operator, '/murid/draf')
    assert.equal(page.body().flash.error, t('students.movements.throttle'))
    // Another account still works.
    const other = await outcome(
      client,
      here.principal,
      `/murid/draf/${movement.publicId}/tetapkan`,
      { revision: 1 }
    )
    assert.equal(other.success, t('students.movements.applied.move'))
  })
})

test.group('Student movements | pupil list and page', (group) => {
  setup(group)
  group.each.timeout(60_000)

  /** Beside the scene: one who left, one left long ago, one whose year just ran out, one cancelled. */
  async function statuses(here: Scene) {
    const recent = await yearFrom(here.school, today().minus({ years: 2 }))
    const long = await yearFrom(here.school, today().minus({ years: 8 }))
    const recentClass = await createClass(here.school, recent, { name: '3A', grade: 3 })
    const longClass = await createClass(here.school, long, { name: '1A', grade: 1 })
    const span = (year: typeof recent): [string, string] => [iso(year.startsOn), iso(year.endsOn)]
    const dewi = await here.pupil('Dewi Keluar', 'D-1')
    await enrolled(here.school, dewi, recentClass, span(recent), 'left')
    const eko = await here.pupil('Eko Lama', 'E-1')
    await enrolled(here.school, eko, longClass, span(long), 'graduated')
    const fitri = await here.pupil('Fitri Tanpa Alasan', 'F-1')
    await enrolled(here.school, fitri, longClass, span(long))
    const galih = await here.pupil('Galih Batal', 'G-1')
    await enrolled(here.school, galih, here.classB, here.whole, null, new Date())
    return { recent, dewi, eko, fitri, galih }
  }

  test('labels and filters for who left, "Salah input" and retention', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    await statuses(here)
    const other = await scene(client, 'SD Uji Lain')
    await statuses(other)
    await here.moveToB()
    const list = async (session: Session, query = '') => {
      const page = await inertiaPage(client, session, `/murid${query}`)
      page.assertStatus(200)
      const { filters, movements, students } = page.body().props
      const rows = students.data as { name: string; status: string }[]
      return { filters, movements, rows, names: rows.map((row) => row.name.split(' ')[0]) }
    }
    for (const session of [here.operator, here.principal]) {
      const all = await list(session)
      assert.deepEqual(Object.fromEntries(all.rows.map((row) => [row.name, row.status])), {
        'Ani Wulandari': 'placed',
        'Budi Santoso': 'placed',
        'Citra Lestari': 'unplaced',
        'Dewi Keluar': 'left',
        'Eko Lama': 'left',
        'Fitri Tanpa Alasan': 'unplaced',
        'Galih Batal': 'wrong_input',
      })
      assert.deepEqual(all.movements, { canView: true, waiting: 1 })
      for (const [value, placement, names] of [
        ['sudah', 'placed', ['Ani', 'Budi']],
        ['belum', 'unplaced', ['Citra', 'Fitri']],
        ['keluar', 'left', ['Dewi', 'Eko']],
        ['salah-input', 'wrong_input', ['Galih']],
        ['boleh-dihapus', 'deletable', ['Eko', 'Fitri']],
      ] as const) {
        const filtered = await list(session, `?penempatan=${value}`)
        assert.equal(filtered.filters.placement, placement)
        assert.deepEqual(filtered.names, [...names], value)
      }
    }
    const homeroom = await list(here.homeroom)
    assert.deepEqual(
      homeroom.rows.map((row) => [row.name, row.status]),
      [['Ani Wulandari', 'placed']]
    )
    assert.deepEqual(homeroom.movements, { canView: false, waiting: 0 })
    const none = await list(here.homeroom, '?penempatan=boleh-dihapus')
    assert.equal(none.filters.placement, 'all')
    assert.deepEqual(none.names, ['Ani'])
    for (const value of ['keluar', 'salah-input']) {
      const filtered = await list(here.homeroom, `?penempatan=${value}`)
      assert.deepEqual(filtered.names, [])
    }
  })

  test('the pupil page: status and drafts by reader, nothing of a draft for a Wali kelas', async ({
    client,
    assert,
  }) => {
    const here = await scene(client)
    const { recent, dewi } = await statuses(here)
    const situation = async (session: Session, student: Student) => {
      const page = await inertiaPage(client, session, `/murid/${student.publicId}`)
      page.assertStatus(200)
      const { status, leftOn, openMovement, allowedKinds, deleteReasons } = page.body().props
      const text = propsText(page.body())
      return { text, props: { status, leftOn, openMovement, allowedKinds, deleteReasons } }
    }
    const left = await situation(here.operator, dewi)
    assert.deepEqual(left.props, {
      status: 'left',
      leftOn: iso(recent.endsOn),
      openMovement: null,
      allowedKinds: ['enter', 'wrong_input', 'delete'],
      deleteReasons: ['parent_request'],
    })
    const forPrincipal = await situation(here.principal, dewi)
    assert.deepEqual(forPrincipal.props, { ...left.props, allowedKinds: [], deleteReasons: [] })

    const empty = { leftOn: null, openMovement: null, allowedKinds: [], deleteReasons: [] }
    const before = await situation(here.homeroom, here.ani)
    assert.deepEqual(before.props, {
      status: 'placed',
      ...empty,
    })
    const movement = await here.prepare(here.ani, 'leave', {
      effectiveOn: today(),
      reason: 'deceased',
      note: NOTE,
    })
    const openMovement = { publicId: movement.publicId, kind: 'leave', status: 'submitted' }
    for (const session of [here.operator, here.principal]) {
      const open = await situation(session, here.ani)
      assert.deepEqual(open.props, { status: 'placed', ...empty, openMovement })
      assert.notInclude(open.text, NOTE)
    }
    // The Wali kelas is told nothing of it: not on the pupil's page, nor in the list.
    const shown = await situation(here.homeroom, here.ani)
    assert.deepEqual(shown.props, { status: 'placed', ...empty })
    const list = await inertiaPage(client, here.homeroom, '/murid')
    for (const text of [shown.text, propsText(list.body())]) {
      for (const secret of [movement.publicId, NOTE, 'deceased', 'submitted']) {
        assert.notInclude(text, secret)
      }
    }
  })
})
