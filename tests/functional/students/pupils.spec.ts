import { test } from '@japa/runner'
import { HttpRequest } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import type { ApiClient } from '@japa/api-client'
import emitter from '@adonisjs/core/services/emitter'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import db from '@adonisjs/lucid/services/db'
import { readSheet } from 'read-excel-file/universal-single-thread'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import type School from '#models/school'
import Student from '#models/student'
import {
  cookieOf,
  createStaffWithRole,
  inertiaPage,
  postForm,
  signIn,
  type Session,
} from '#tests/accounts'
import { createSchool, eventually, PASSWORD, visit, type EmailUser } from '#tests/helpers'
import { asSchool, createMember } from '#tests/tenancy'
import User from '#models/user'
import { STUDENT_IMPORTS_PER_HOUR } from '#start/limiter'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { saveAcademicYear, today } from '../../../app/school_year/academic_years.js'
import type SchoolClass from '../../../app/school_year/models/school_class.js'
import { endEnrollment, enrol, moveClass } from '../../../app/students/enrollments.js'
import { correctNumbers } from '../../../app/students/numbers.js'
import { createClass, createYear, signInAs } from '../school_year/fixtures.js'

/**
 * Data murid (RS-91 part b2, D-694): who sees which pupils and fields on
 * the list and the pupil page, the correction of NISN and NIS, the
 * export the import reads back, the school wall, and the shared
 * `homeroom` prop.
 */

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const PHONE = '+6281234567890'
const MASKED = '0812-****-7890'
const UNKNOWN = '01890000-0000-7000-8000-000000000000'

const t = (key: string, params: Record<string, string | number> = {}) =>
  i18nManager.locale('id').t(key, params)

function startYear() {
  const now = today()
  return now.month >= 7 ? now.year : now.year - 1
}

/** A school year that began a month ago, whatever today is. */
function yearAroundToday(target: School) {
  const startsOn = today().minus({ months: 1 })
  return asSchool(target, () =>
    saveAcademicYear({
      startsOn,
      evenSemesterStartsOn: startsOn.plus({ months: 6 }),
      endsOn: startsOn.plus({ months: 11 }),
    })
  )
}

function addPupil(target: School, values: Partial<Student> & { name: string }) {
  return asSchool(target, () => Student.create({ gender: 'l', ...values }))
}

function place(target: School, student: Student, schoolClass: SchoolClass, startedOn = today()) {
  return asSchool(target, () =>
    enrol({ studentId: student.id, classId: schoolClass.id, startedOn })
  )
}

const FULL = {
  birthDate: DateTime.fromISO('2016-05-04'),
  religion: 'katolik',
  parentName: 'Ibu Rahasia',
  parentWhatsapp: PHONE,
  address: 'Jalan Tersembunyi 9',
} as const

/** The page props without the shared texts, as text to search. */
function pagePropsText(body: { props: Record<string, unknown> }) {
  const { messages, ...props } = body.props
  return JSON.stringify(props)
}

/**
 * A school with class 4A (its Wali kelas signed in as `homeroom`) and
 * 4B, one full pupil in each, and one pupil without a class.
 */
async function scene(
  client: ApiClient,
  name = 'SD Uji Murid',
  makeYear = (school: School) => createYear(school, startYear())
) {
  const school = await createSchool(name)
  const year = await makeYear(school)
  const homeroom = await signInAs(client, school, 'teacher')
  const classA = await createClass(school, year, { name: '4A', homeroomTeacherId: homeroom.userId })
  const classB = await createClass(school, year, { name: '4B' })
  const ani = await addPupil(school, {
    name: 'Ani Wulandari',
    nisn: '0099999991',
    nis: 'A-1',
    gender: 'p',
    ...FULL,
  })
  const budi = await addPupil(school, { name: 'Budi Santoso', nisn: '0099999992', ...FULL })
  const citra = await addPupil(school, { name: 'Citra Lestari' })
  await place(school, ani, classA)
  await place(school, budi, classB)
  return { school, year, homeroom, classA, classB, ani, budi, citra }
}

const namesOf = (page: { body(): any }) =>
  (page.body().props.students.data as { name: string }[]).map((row) => row.name)

async function dataLogs(school: School) {
  return db
    .connection('owner')
    .from('student_data_logs')
    .where('school_id', school.id)
    .where('action', 'like', 'student.%')
    .orderBy('id')
}

function correct(client: ApiClient, session: Session, pupil: string, data: Record<string, string>) {
  return postForm(client, session, `/murid/${pupil}/nomor-induk`, data, '/akun')
}

/** The field errors the pupil page shows after a refused correction. */
async function errorsAfter(client: ApiClient, session: Session, pupil: string) {
  const page = await inertiaPage(client, session, `/murid/${pupil}`)
  return page.body().props.errors as Record<string, string>
}

async function download(client: ApiClient, session: Session, path = '/murid/ekspor') {
  return visit(client, 'app', path, cookieOf(session)).setup((request) => {
    request.request.buffer(true).parse((res, callback) => {
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => callback(null, Buffer.concat(chunks)))
    })
  })
}

/** The import preview's report on an exported file. */
async function previewOf(client: ApiClient, session: Session, bytes: Buffer) {
  const page = await inertiaPage(client, session, '/murid/impor')
  const preview = await client
    .post('/murid/impor/pratinjau')
    .header('host', hosts.app)
    .header('x-csrf-token', page.cookie('XSRF-TOKEN')!.value as string)
    .withCookie(sessionCookieNames.app, session.sessionId)
    .withInertia()
    .file('file', bytes, { filename: 'data-murid.xlsx', contentType: XLSX })
  preview.assertStatus(200)
  return preview.body().props.report
}

function setup(group: { each: { setup: (hook: () => Promise<() => Promise<void>>) => unknown } }) {
  group.each.setup(async () => {
    const cleanup = await testUtils.db('owner').truncate()
    await limiter.clear(['memory'])
    return cleanup
  })
}

test.group('Students | list', (group) => {
  setup(group)

  test('operator and principal see every pupil, with the number masked and nothing else', async ({
    client,
    assert,
  }) => {
    const { school, year, classA, classB, ani } = await scene(client)
    for (const role of ['operator', 'principal'] as const) {
      const member = await signInAs(client, school, role)
      const page = await inertiaPage(client, member, '/murid')
      page.assertStatus(200)
      assert.equal(page.body().component, 'students/index')
      const { props } = page.body()
      assert.equal(props.scope, 'school')
      assert.equal(props.canImport, role === 'operator')
      assert.equal(props.canExport, role === 'operator')
      assert.equal(props.currentYear, year.name)
      assert.deepEqual(props.classes, [
        { publicId: classA.publicId, name: '4A' },
        { publicId: classB.publicId, name: '4B' },
      ])
      assert.deepEqual(props.filters, { search: '', class: null, placement: 'all', page: 1 })
      assert.deepEqual(props.students.meta, { total: 3, page: 1, perPage: 50, lastPage: 1 })
      assert.deepEqual(props.students.data[0], {
        publicId: ani.publicId,
        name: 'Ani Wulandari',
        nisn: '0099999991',
        nis: 'A-1',
        gender: 'p',
        className: '4A',
        parentWhatsapp: MASKED,
        status: 'placed',
      })
      assert.isNull(props.students.data[2].className)
      const text = pagePropsText(page.body())
      for (const secret of ['81234567890', 'katolik', 'Rahasia', 'Tersembunyi', '2016-05-04']) {
        assert.notInclude(text, secret, `${role}: ${secret}`)
      }
    }
  })

  test('a Wali kelas sees only the pupils on the roll today in their class', async ({
    client,
    assert,
  }) => {
    const { homeroom, classA, classB } = await scene(client)
    const page = await inertiaPage(client, homeroom, '/murid')
    assert.equal(page.body().props.scope, 'homeroom')
    assert.isFalse(page.body().props.canImport)
    assert.isFalse(page.body().props.canExport)
    assert.deepEqual(page.body().props.classes, [{ publicId: classA.publicId, name: '4A' }])
    assert.deepEqual(namesOf(page), ['Ani Wulandari'])
    const text = pagePropsText(page.body())
    assert.include(text, MASKED)
    for (const secret of ['81234567890', 'katolik', 'Rahasia', 'Tersembunyi']) {
      assert.notInclude(text, secret)
    }

    for (const query of [`kelas=${classB.publicId}`, 'cari=Budi', 'penempatan=belum']) {
      const filtered = await inertiaPage(client, homeroom, `/murid?${query}`)
      filtered.assertStatus(200)
      assert.deepEqual(namesOf(filtered), [], query)
    }
  })

  test('a teacher without a class gets an empty state, also with an added role', async ({
    client,
    assert,
  }) => {
    const { school, ani, classA } = await scene(client)
    const teacher = await signInAs(client, school, 'teacher')
    const user = await User.findOrFail(teacher.userId)
    for (const role of ['guru_piket', 'wakil_kepala', 'guru_bk'] as const) {
      await createMember(school, role, user as EmailUser)
    }
    for (const path of ['/murid', `/murid?kelas=${classA.publicId}`, '/murid?cari=Ani']) {
      const page = await inertiaPage(client, teacher, path)
      page.assertStatus(200)
      assert.equal(page.body().props.scope, 'none')
      assert.deepEqual(page.body().props.classes, [])
      assert.deepEqual(page.body().props.students.data, [])
      assert.equal(page.body().props.students.meta.total, 0)
    }
    const detail = await visit(client, 'app', `/murid/${ani.publicId}`, cookieOf(teacher))
    detail.assertStatus(404)
  })

  test('filters by search, class and placement; odd values are no filter', async ({
    client,
    assert,
  }) => {
    const { school, classB } = await scene(client)
    await addPupil(school, { name: 'Dodi', nis: '100%_X' })
    const operator = await signInAs(client, school)
    const cases: [string, string[]][] = [
      ['cari=wulan', ['Ani Wulandari']],
      ['cari=9999992', ['Budi Santoso']],
      ['cari=a-1', ['Ani Wulandari']],
      ['cari=%25', ['Dodi']],
      ['cari=_', ['Dodi']],
      ['cari=%5C', []],
      ['cari=%00%20', ['Ani Wulandari', 'Budi Santoso', 'Citra Lestari', 'Dodi']],
      [`kelas=${classB.publicId}`, ['Budi Santoso']],
      [`kelas=${classB.publicId}&penempatan=belum`, []],
      [`kelas=${UNKNOWN}`, []],
      ['penempatan=sudah', ['Ani Wulandari', 'Budi Santoso']],
      ['penempatan=belum', ['Citra Lestari', 'Dodi']],
      [
        'kelas=x&penempatan=toString&cari[]=Ani&halaman=-3',
        ['Ani Wulandari', 'Budi Santoso', 'Citra Lestari', 'Dodi'],
      ],
    ]
    for (const [query, expected] of cases) {
      const page = await inertiaPage(client, operator, `/murid?${query}`)
      page.assertStatus(200)
      assert.deepEqual(namesOf(page), expected, query)
    }
    const page = await inertiaPage(
      client,
      operator,
      `/murid?cari=%20Budi%20%20San&kelas=${classB.publicId}&penempatan=sudah&halaman=99`
    )
    assert.deepEqual(page.body().props.filters, {
      search: 'Budi San',
      class: classB.publicId,
      placement: 'placed',
      page: 1,
    })
    assert.deepEqual(namesOf(page), ['Budi Santoso'])
  })

  test('pages hold 50 pupils and a page past the end is the last one', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Halaman')
    const operator = await signInAs(client, school)
    await asSchool(school, () =>
      Student.createMany(
        Array.from({ length: 51 }, (_, index) => ({
          name: `Murid ${String.fromCharCode(65 + (index % 26))}${index}`,
          gender: 'l' as const,
        }))
      )
    )
    const first = await inertiaPage(client, operator, '/murid')
    assert.lengthOf(namesOf(first), 50)
    assert.isNull(first.body().props.currentYear)
    const last = await inertiaPage(client, operator, '/murid?halaman=9')
    assert.lengthOf(namesOf(last), 1)
    assert.deepEqual(last.body().props.students.meta, {
      total: 51,
      page: 2,
      perPage: 50,
      lastPage: 2,
    })
  })
})

test.group('Students | detail', (group) => {
  setup(group)

  test('operator, principal and the Wali kelas read the full record', async ({
    client,
    assert,
  }) => {
    const { school, year, homeroom, classA, ani } = await scene(client)
    const readers = [
      { session: homeroom, corrects: false },
      { session: await signInAs(client, school, 'principal'), corrects: false },
      { session: await signInAs(client, school), corrects: true },
    ]
    for (const { session, corrects } of readers) {
      const page = await inertiaPage(client, session, `/murid/${ani.publicId}`)
      page.assertStatus(200)
      assert.equal(page.body().component, 'students/show')
      const { student, enrollments, canCorrectNumbers } = page.body().props
      assert.equal(canCorrectNumbers, corrects)
      assert.deepEqual(student, {
        publicId: ani.publicId,
        name: 'Ani Wulandari',
        nisn: '0099999991',
        nis: 'A-1',
        gender: 'p',
        birthDate: '2016-05-04',
        religion: 'katolik',
        parentName: 'Ibu Rahasia',
        parentWhatsapp: { display: '0812-3456-7890', url: 'https://wa.me/6281234567890' },
        address: 'Jalan Tersembunyi 9',
        className: '4A',
      })
      assert.lengthOf(enrollments, 1)
      assert.deepEqual(Object.keys(enrollments[0]).sort(), [
        'academicYear',
        'className',
        'endReason',
        'endedOn',
        'publicId',
        'startedOn',
      ])
      assert.deepInclude(enrollments[0], {
        className: classA.name,
        academicYear: year.name,
        startedOn: today().toISODate(),
        endedOn: `${startYear() + 1}-06-30`,
        endReason: null,
      })
    }
  })

  test('a Wali kelas cannot open a pupil of another class, one who moved out or one who left', async ({
    client,
    assert,
  }) => {
    // Moving needs an enrolment that began before today, so the year started a month ago.
    const { school, homeroom, classA, classB, budi, citra } = await scene(
      client,
      'SD Uji Murid',
      yearAroundToday
    )
    const moved = await addPupil(school, { name: 'Eka Pindah' })
    const left = await addPupil(school, { name: 'Fajar Keluar' })
    const joined = await addPupil(school, { name: 'Gita Masuk' })
    const before = today().minus({ days: 1 })
    await place(school, moved, classA, before)
    await place(school, left, classA, before)
    await place(school, joined, classB, before)
    await asSchool(school, async () => {
      await moveClass({ studentId: moved.id, classId: classB.id, startsOn: today() })
      await endEnrollment({ studentId: left.id, endedOn: before, reason: 'left', note: 'Sakit' })
      await moveClass({ studentId: joined.id, classId: classA.id, startsOn: today() })
    })
    // The history in another class stays out of the Wali kelas's page (D-614).
    const page = await inertiaPage(client, homeroom, `/murid/${joined.publicId}`)
    page.assertStatus(200)
    assert.deepEqual(
      page.body().props.enrollments.map((row: { className: string }) => row.className),
      ['4A']
    )
    const operator = await signInAs(client, school)
    const full = await inertiaPage(client, operator, `/murid/${joined.publicId}`)
    assert.deepEqual(
      full.body().props.enrollments.map((row: { className: string }) => row.className),
      ['4A', '4B']
    )
    const gone = await inertiaPage(client, operator, `/murid/${left.publicId}`)
    assert.equal(gone.body().props.enrollments[0].endReason, 'left')
    assert.isNull(gone.body().props.student.className)
    assert.notInclude(pagePropsText(gone.body()), 'Sakit')
    for (const pupil of [budi, citra, moved, left]) {
      const refused = await visit(client, 'app', `/murid/${pupil.publicId}`, cookieOf(homeroom))
      refused.assertStatus(404)
      assert.notInclude(refused.text(), pupil.name)
    }
  })

  test('a cancelled enrolment gives a Wali kelas no access and is not listed', async ({
    client,
    assert,
  }) => {
    const { school, homeroom, ani } = await scene(client)
    await db
      .connection('owner')
      .from('enrollments')
      .where('student_id', ani.id)
      .update({ cancelled_at: new Date() })
    const page = await visit(client, 'app', `/murid/${ani.publicId}`, cookieOf(homeroom))
    page.assertStatus(404)
    const operator = await signInAs(client, school)
    const detail = await inertiaPage(client, operator, `/murid/${ani.publicId}`)
    assert.deepEqual(detail.body().props.enrollments, [])
    assert.isNull(detail.body().props.student.className)
  })
})

test.group('Students | browser history', (group) => {
  setup(group)

  // The test host is plain http, where history is not encrypted (tests/unit/once_shown.spec.ts),
  // so requests count as https here. (X-Forwarded-Proto cannot do it: the framework keeps
  // its first answer on whether an address is a trusted proxy for the whole process.)
  test('list and pupil page are history-encrypted for operator and Wali kelas; sign-out clears the key', async ({
    client,
    assert,
    cleanup,
  }) => {
    const original = Object.getOwnPropertyDescriptor(HttpRequest.prototype, 'secure')!
    Object.defineProperty(HttpRequest.prototype, 'secure', { ...original, value: () => true })
    cleanup(() => {
      Object.defineProperty(HttpRequest.prototype, 'secure', original)
    })
    const { school, homeroom, ani } = await scene(client)
    const readers = { operator: await signInAs(client, school), homeroom }
    for (const [reader, session] of Object.entries(readers)) {
      for (const [path, component] of [
        ['/murid', 'students/index'],
        [`/murid/${ani.publicId}`, 'students/show'],
      ]) {
        const page = await inertiaPage(client, session, path)
        page.assertStatus(200)
        assert.equal(page.body().component, component)
        assert.isTrue(page.body().encryptHistory, `${reader} ${component}`)
      }
      const out = await postForm(client, session, '/keluar', {}, '/akun')
      const signedOut = await inertiaPage(client, out.session, '/masuk')
      assert.isTrue(signedOut.body().clearHistory, reader)
    }
  })
})

test.group('Students | a search word stays out of redirect addresses', (group) => {
  setup(group)

  // Only /murid addresses are cleaned in the web server's log (D-694), so a redirect away
  // from there must not carry the query along.
  const SEARCHES = ['/murid?cari=Wulandari&kelas=x', '/murid/ekspor?cari=Wulandari']

  test('an expired session goes to a bare /masuk; the word is not kept for after sign-in', async ({
    client,
    assert,
    cleanup,
  }) => {
    const school = await createSchool('SD Uji Alamat')
    const { user } = await createMember(school, 'operator')
    const stored: string[] = []
    const keep = ({ session }: { session: { all(): unknown } }) => {
      stored.push(JSON.stringify(session.all()))
    }
    emitter.on('session:committed', keep)
    cleanup(() => emitter.off('session:committed', keep))
    for (const path of SEARCHES) {
      for (const inertia of [false, true]) {
        const request = visit(client, 'app', path)
        const response = await (inertia ? request.withInertia() : request)
        response.assertStatus(302)
        assert.equal(response.header('location'), '/masuk', path)
        assert.notInclude(response.text(), 'Wulandari')

        const guest: Session = {
          area: 'app',
          sessionId: response.cookie(sessionCookieNames.app)!.value as string,
        }
        const page = await inertiaPage(client, guest, '/masuk')
        assert.exists(page.body().flash.error)
        // Back after the session expired shows no pupil page either.
        assert.isTrue(page.body().clearHistory, path)
        const signedIn = await postForm(
          client,
          guest,
          '/masuk',
          { login: user.email!, password: PASSWORD },
          '/masuk'
        )
        assert.equal(signedIn.response.header('location'), '/kalender')
      }
    }
    assert.isNotEmpty(stored)
    assert.notInclude(stored.join(), 'Wulandari')
  })

  test('a fetch that asks for JSON still gets a 401', async ({ client }) => {
    const response = await visit(client, 'app', SEARCHES[0]).header('accept', 'application/json')
    response.assertStatus(401)
  })

  test('an ended session and an initial password redirect without the query', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Uji Alamat')
    for (const path of SEARCHES) {
      const operator = await signInAs(client, school)
      const user = await User.findOrFail(operator.userId)
      await user.merge({ passwordChangeRequired: true }).save()
      const first = await visit(client, 'app', path, cookieOf(operator))
      first.assertStatus(302)
      assert.equal(first.header('location'), '/akun/kata-sandi-awal', path)

      await user.merge({ password: 'kata sandi lain 42' }).save()
      const ended = await visit(client, 'app', path, cookieOf(operator))
      ended.assertStatus(302)
      assert.equal(ended.header('location'), '/masuk', path)
    }
  })
})

test.group('Students | who gets nothing', (group) => {
  setup(group)

  test('supervisors, staff and guests reach no pupil route', async ({ client, assert }) => {
    const { school, ani } = await scene(client)
    const paths = ['/murid', `/murid/${ani.publicId}`, '/murid/ekspor']

    // A pengawas: an approved assignment to the school, no membership in it.
    const supervisor = await User.create({
      name: 'Pengawas Uji',
      email: 'pengawas@uji.test',
      password: PASSWORD,
      nip: null,
    })
    await db.connection('owner').table('supervisor_assignments').insert({
      school_id: school.id,
      user_id: supervisor.id,
      status: 'approved',
      started_on: today().toISODate(),
      decided_at: new Date(),
      created_at: new Date(),
      updated_at: new Date(),
    })
    const session = await signIn(client, 'app', supervisor.email)
    for (const path of paths) {
      const page = await visit(client, 'app', path, cookieOf(session))
      page.assertStatus(403)
      assert.notInclude(page.text(), 'Ani Wulandari')
    }

    const support = await createStaffWithRole('support')
    const staff = await signIn(client, 'admin', support.email)
    for (const path of paths) {
      const onConsole = await visit(client, 'admin', path, cookieOf(staff))
      onConsole.assertStatus(404)
      // The staff session id under the app's cookie name signs nobody in.
      const onApp = await visit(client, 'app', path, {
        name: sessionCookieNames.app,
        sessionId: staff.sessionId,
      })
      onApp.assertStatus(302)
      const guest = await visit(client, 'app', path)
      guest.assertStatus(302)
    }
  })

  test('no pupil of another school in list, detail, correction or export', async ({
    client,
    assert,
  }) => {
    const own = await scene(client, 'SD Uji A')
    const other = await createSchool('SD Uji B')
    const otherYear = await createYear(other, startYear())
    const otherClass = await createClass(other, otherYear, { name: '4A' })
    const foreign = await addPupil(other, { name: 'Zahra Sekolah Lain', nisn: '0088888888' })
    await place(other, foreign, otherClass)

    for (const session of [
      await signInAs(client, own.school),
      await signInAs(client, own.school, 'principal'),
      own.homeroom,
    ]) {
      const list = await inertiaPage(client, session, '/murid')
      assert.notInclude(namesOf(list), foreign.name)
      const search = await inertiaPage(client, session, '/murid?cari=Zahra')
      assert.deepEqual(namesOf(search), [])
      const byClass = await inertiaPage(client, session, `/murid?kelas=${otherClass.publicId}`)
      assert.deepEqual(namesOf(byClass), [])
      const page = await visit(client, 'app', `/murid/${foreign.publicId}`, cookieOf(session))
      page.assertStatus(404)
    }

    const operator = await signInAs(client, own.school)
    for (const nisn of ['0077777777', 'salah']) {
      const { response } = await correct(client, operator, foreign.publicId, { nisn, nis: '' })
      response.assertStatus(404)
    }
    const unchanged = await asSchool(other, () => Student.findOrFail(foreign.id))
    assert.equal(unchanged.nisn, '0088888888')
    assert.lengthOf(await dataLogs(other), 0)

    // The same NISN in another school is no clash.
    const { response } = await correct(client, operator, own.ani.publicId, { nisn: '0088888888' })
    response.assertStatus(302)
    assert.deepEqual(await errorsAfter(client, operator, own.ani.publicId), {})

    const file = await download(client, operator)
    const rows = await readSheet(file.body() as Buffer)
    assert.deepEqual(
      rows.slice(1).map((row) => row[0]),
      ['Ani Wulandari', 'Budi Santoso', 'Citra Lestari']
    )
  })
})

test.group('Students | correcting NISN and NIS', (group) => {
  setup(group)

  test('the operator corrects and clears; one log row per change, none when equal', async ({
    client,
    assert,
  }) => {
    const { school, ani } = await scene(client)
    const operator = await signInAs(client, school)
    const read = () => asSchool(school, () => Student.findOrFail(ani.id))

    const { response } = await correct(client, operator, ani.publicId, {
      nisn: ' 0011111111 ',
      nis: 'a-1',
    })
    response.assertStatus(302)
    response.assertHeader('location', `/murid/${ani.publicId}`)
    let student = await read()
    assert.equal(student.nisn, '0011111111')
    assert.equal(student.nis, 'a-1')

    await correct(client, operator, ani.publicId, { nisn: '0011111111', nis: 'a-1' })
    assert.lengthOf(await dataLogs(school), 1)

    // A missing field is kept; an empty one clears.
    await correct(client, operator, ani.publicId, { nis: '' })
    student = await read()
    assert.equal(student.nisn, '0011111111')
    assert.isNull(student.nis)
    await correct(client, operator, ani.publicId, { nisn: '  ', nis: '' })
    student = await read()
    assert.isNull(student.nisn)
    assert.equal(student.parentWhatsapp, PHONE)

    const logs = await dataLogs(school)
    assert.deepEqual(
      logs.map((row) => row.changes),
      [
        {
          nisn: { from: '0099999991', to: '0011111111' },
          nis: { from: 'A-1', to: 'a-1' },
        },
        { nis: { from: 'a-1', to: null } },
        { nisn: { from: '0011111111', to: null } },
      ]
    )
    for (const row of logs) {
      assert.equal(row.action, 'student.updated')
      assert.equal(Number(row.actor_user_id), operator.userId)
      assert.equal(Number(row.student_id), ani.id)
    }
  })

  test('two corrections at once wait for each other, so the log holds the replaced value', async ({
    assert,
    client,
  }) => {
    const { school, ani } = await scene(client)

    // The first keeps its transaction open until the second is blocked by it. Without the row
    // lock the second has by then read the old number and logs that as `from`.
    let locked!: (pid: number) => void
    const lockHeld = new Promise<number>((resolve) => (locked = resolve))
    const first = asSchool(school, () =>
      tenantTransaction(async (trx) => {
        await correctNumbers(ani.publicId, { nisn: '0011111111' })
        const { rows } = await trx.rawQuery('SELECT pg_backend_pid() AS pid')
        const pid = rows[0].pid as number
        locked(pid)
        await eventually(
          async () => {
            const waiting = await db
              .connection('owner')
              .rawQuery(
                'SELECT 1 FROM pg_locks WHERE NOT granted AND ? = ANY(pg_blocking_pids(pid))',
                [pid]
              )
            return waiting.rows.length > 0
          },
          5000,
          'the second correction to wait'
        )
      })
    )
    await Promise.race([lockHeld, first])
    const second = asSchool(school, () => correctNumbers(ani.publicId, { nisn: '0022222222' }))
    await Promise.all([first, second])

    const student = await asSchool(school, () => Student.findOrFail(ani.id))
    assert.equal(student.nisn, '0022222222')
    const logs = await dataLogs(school)
    assert.deepEqual(
      logs.map((row) => row.changes),
      [
        { nisn: { from: '0099999991', to: '0011111111' } },
        { nisn: { from: '0011111111', to: '0022222222' } },
      ]
    )
  })

  test('refused values and clashes come back on their field and change nothing', async ({
    client,
    assert,
  }) => {
    const { school, ani, budi } = await scene(client)
    const operator = await signInAs(client, school)
    const cases: [Record<string, string>, Record<string, string>][] = [
      [
        { nisn: '12345', nis: 'x'.repeat(31) },
        {
          nisn: t('students.numbers.errors.nisn_digits', { length: 10 }),
          nis: t('students.numbers.errors.nis_too_long', { max: 30 }),
        },
      ],
      [{ nis: 'A\u00072' }, { nis: t('students.numbers.errors.nis_control_chars') }],
      [{ nisn: '0099999991', nis: '' }, { nisn: t('students.errors.nisn_taken') }],
      [{ nis: 'a-1' }, { nis: t('students.errors.nis_taken') }],
    ]
    for (const [data, expected] of cases) {
      const { response, session } = await correct(client, operator, budi.publicId, data)
      response.assertStatus(302)
      assert.deepEqual(await errorsAfter(client, session, budi.publicId), expected)
    }
    const student = await asSchool(school, () => Student.findOrFail(budi.id))
    assert.equal(student.nisn, '0099999992')
    assert.isNull(student.nis)
    assert.lengthOf(await dataLogs(school), 0)
    assert.exists(ani)
  })

  test('a list or number in a JSON body is refused, not stored', async ({ client, assert }) => {
    const { school, budi } = await scene(client)
    const operator = await signInAs(client, school)
    const page = await inertiaPage(client, operator, `/murid/${budi.publicId}`)
    const response = await client
      .post(`/murid/${budi.publicId}/nomor-induk`)
      .header('host', hosts.app)
      .header('x-csrf-token', page.cookie('XSRF-TOKEN')!.value as string)
      .withCookie(sessionCookieNames.app, operator.sessionId)
      .redirects(0)
      .json({ nisn: 99999993, nis: ['A-9'] })
    response.assertStatus(302)
    assert.deepEqual(await errorsAfter(client, operator, budi.publicId), {
      nisn: t('students.numbers.errors.nisn_digits', { length: 10 }),
      nis: t('students.numbers.errors.nis_not_text'),
    })
  })

  test('principal and Wali kelas cannot correct or export', async ({ client, assert }) => {
    const { school, homeroom, ani } = await scene(client)
    for (const session of [homeroom, await signInAs(client, school, 'principal')]) {
      const { response } = await correct(client, session, ani.publicId, { nisn: '', nis: '' })
      response.assertStatus(403)
      const file = await visit(client, 'app', '/murid/ekspor', cookieOf(session))
      file.assertStatus(403)
    }
    const student = await asSchool(school, () => Student.findOrFail(ani.id))
    assert.equal(student.nisn, '0099999991')
    assert.lengthOf(await db.connection('owner').from('staff_activity_logs'), 0)
  })
})

test.group('Students | export', (group) => {
  setup(group)

  test('the import reads the export back with every row unchanged', async ({ client, assert }) => {
    const { school } = await scene(client)
    const operator = await signInAs(client, school)
    await addPupil(school, {
      name: "Nur 'Aini",
      nis: '=1+1',
      gender: 'p',
      birthDate: DateTime.fromISO('2015-12-31'),
      religion: 'khonghucu',
      parentName: 'Ahmad, S.Pd.',
      parentWhatsapp: '+628123456789',
      address: 'Jalan Mawar 1 <A> & "B"\nRT 01  RW 02',
    })
    await addPupil(school, { name: 'Tanpa Nomor', birthDate: DateTime.fromISO('2016-02-29') })
    await asSchool(school, () =>
      Student.query().where('name', 'Citra Lestari').update({ nis: '0007' })
    )

    const file = await download(client, operator)
    file.assertStatus(200)
    assert.equal(file.header('content-type'), XLSX)
    assert.equal(file.header('cache-control'), 'no-store')
    assert.include(file.header('content-disposition'), `data-murid-${today().toISODate()}.xlsx`)
    const bytes = file.body() as Buffer
    const [heading, first] = await readSheet(bytes)
    assert.deepEqual(heading, [
      'Nama*',
      'NISN',
      'NIS',
      'Jenis Kelamin*',
      'Tanggal Lahir',
      'Agama',
      'Nama Orang Tua/Wali',
      'Nomor WhatsApp Orang Tua',
      'Alamat',
      'Kelas',
    ])
    assert.deepEqual(first, [
      'Ani Wulandari',
      '0099999991',
      'A-1',
      'Perempuan',
      new Date('2016-05-04T00:00:00Z'),
      'Katolik',
      'Ibu Rahasia',
      '0812-3456-7890',
      'Jalan Tersembunyi 9',
      '4A',
    ])

    const report = await previewOf(client, operator, bytes)
    assert.deepEqual(report.issues, [])
    assert.deepEqual(report.counts, { add: 0, update: 0, unchanged: 5, wrong: 0, placed: 0 })
  })

  // The matching rule is D-686's; `students.list.export_note` tells the operator.
  test('a pupil without NISN, NIS and birth date reads back as new until a number is filled in', async ({
    client,
    assert,
  }) => {
    const { school, citra } = await scene(client)
    const operator = await signInAs(client, school)
    const readBack = async () => {
      const file = await download(client, operator, '/murid/ekspor?cari=Citra')
      return previewOf(client, operator, file.body() as Buffer)
    }

    const report = await readBack()
    assert.deepEqual(report.counts, { add: 1, update: 0, unchanged: 0, wrong: 0, placed: 0 })
    assert.lengthOf(report.issues, 1)
    assert.deepInclude(report.issues[0], { row: 2, kind: 'warning', reason: 'similar_name' })

    await correct(client, operator, citra.publicId, { nis: 'C-1' })
    const filled = await readBack()
    assert.deepEqual(filled.issues, [])
    assert.deepEqual(filled.counts, { add: 0, update: 0, unchanged: 1, wrong: 0, placed: 0 })
  })

  test('is limited per account in an hour; another operator still exports', async ({
    client,
    assert,
    cleanup,
  }) => {
    // The counters are in memory and user ids start over per test: leave none behind.
    cleanup(() => limiter.clear(['memory']))
    const { school } = await scene(client)
    const operator = await signInAs(client, school)
    const other = await signInAs(client, school)
    for (let sent = 0; sent < STUDENT_IMPORTS_PER_HOUR; sent++) {
      const file = await download(client, operator, '/murid/ekspor?cari=tidakada')
      file.assertStatus(200)
    }

    // The web throttle answers with a redirect back, without a file.
    const refused = await download(client, operator)
    refused.assertStatus(302)
    assert.notEqual(refused.header('content-type'), XLSX)
    const exports = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'student.export')
    assert.lengthOf(exports, STUDENT_IMPORTS_PER_HOUR)

    const allowed = await download(client, other)
    allowed.assertStatus(200)
  }).timeout(60_000)

  test('follows the filters and logs the row count without the search', async ({
    client,
    assert,
  }) => {
    const { school, classB } = await scene(client)
    const operator = await signInAs(client, school)
    const names = async (query: string) => {
      const file = await download(client, operator, `/murid/ekspor?${query}`)
      const rows = await readSheet(file.body() as Buffer)
      return rows.slice(1).map((row) => row[0])
    }
    assert.deepEqual(await names('cari=Wulandari&halaman=7'), ['Ani Wulandari'])
    assert.deepEqual(await names(`kelas=${classB.publicId}`), ['Budi Santoso'])
    assert.deepEqual(await names('penempatan=belum'), ['Citra Lestari'])
    assert.deepEqual(await names('cari=tidakada'), [])

    const logs = await db
      .connection('owner')
      .from('staff_activity_logs')
      .where('action', 'student.export')
      .orderBy('id')
    assert.lengthOf(logs, 4)
    assert.deepEqual(logs[0].changes, {
      school_id: school.id,
      by_user_id: operator.userId,
      rows: 1,
      filtered: true,
    })
    assert.equal(logs[3].changes.rows, 0)
    assert.notInclude(JSON.stringify(logs), 'Wulandari')
  })
})

test.group('Students | shared homeroom prop', (group) => {
  setup(group)

  test('true only for an active teacher who is Wali kelas now', async ({ client, assert }) => {
    const { school, year, homeroom } = await scene(client)
    const homeroomOf = async (session: Session, path = '/akun') => {
      const page = await inertiaPage(client, session, path)
      return page.body().props.homeroom
    }

    assert.isTrue(await homeroomOf(homeroom))
    assert.isFalse(await homeroomOf(await signInAs(client, school, 'teacher')))

    // A principal named as homeroom teacher still acts as principal.
    const principal = await signInAs(client, school, 'principal')
    await createClass(school, year, { name: '5A', grade: 5, homeroomTeacherId: principal.userId })
    assert.isFalse(await homeroomOf(principal))
    assert.isFalse(await homeroomOf(await signInAs(client, school)))

    const guest = await visit(client, 'app', '/masuk').withInertia()
    assert.isFalse(guest.body().props.homeroom)
    const support = await createStaffWithRole('support')
    const staff = await signIn(client, 'admin', support.email)
    assert.isFalse(await homeroomOf(staff, '/'))
  })
})
