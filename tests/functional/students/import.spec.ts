import { test } from '@japa/runner'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DateTime } from 'luxon'
import type { ApiClient } from '@japa/api-client'
import app from '@adonisjs/core/services/app'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import limiter from '@adonisjs/limiter/services/main'
import { SessionCollection } from '@adonisjs/session'
import db from '@adonisjs/lucid/services/db'
import writeXlsxFile, { type Row } from 'write-excel-file/node'
import { readSheet } from 'read-excel-file/universal-single-thread'
import { hosts } from '#config/hosts'
import { sessionCookieNames } from '#config/session'
import Enrollment from '#models/enrollment'
import type School from '#models/school'
import Student from '#models/student'
import { cookieOf, inertiaPage, type Session } from '#tests/accounts'
import { createSchool, visit } from '#tests/helpers'
import { asSchool, createMember } from '#tests/tenancy'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../../../app/school_year/academic_years.js'
import { deleteClass } from '../../../app/school_year/classes.js'
import { SchoolYearRuleError } from '../../../app/school_year/errors.js'
import type AcademicYear from '../../../app/school_year/models/academic_year.js'
import type SchoolClass from '../../../app/school_year/models/school_class.js'
import { endEnrollment, enrol } from '../../../app/students/enrollments.js'
import { StudentRuleError, studentDbError } from '../../../app/students/errors.js'
import { applyMovement, prepareMovement } from '../../../app/students/movements.js'
import { createClass, createYear, signInAs } from '../school_year/fixtures.js'

/**
 * Impor data murid (RS-91 part b, D-686, D-687): the template, the
 * preview that saves nothing, *Simpan* adding and updating by NISN, NIS
 * and name with birth date, refused rows, empty cells, class placement,
 * one `group_id` with masked parent numbers in the log, the tenancy
 * wall, operator only, and no temporary file left behind.
 */

const PAGE = '/murid/impor'
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const HEADINGS = [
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
]

type Report = {
  saved: boolean
  counts: { add: number; update: number; unchanged: number; wrong: number; placed: number }
  issues: { row: number; column: string | null; kind: string; reason: string; message: string }[]
  issuesHidden: number
}

const t = (key: string, params: Record<string, string | number> = {}) =>
  i18nManager.locale('id').t(key, params)

function xlsx(rows: Row[], headings: string[] = HEADINGS) {
  return writeXlsxFile([headings, ...rows], { dateFormat: 'dd/mm/yyyy' }).toBuffer()
}

/** The school year that holds today (July to June). */
function startYear() {
  const now = today()
  return now.month >= 7 ? now.year : now.year - 1
}

async function school(name = 'SD Uji Impor') {
  const created = await createSchool(name)
  const year = await createYear(created, startYear())
  return { school: created, year }
}

/** A multipart POST of the page with `file`, answered as Inertia. */
async function upload(
  client: ApiClient,
  session: Session,
  path: string,
  file: Buffer | null,
  fileName = 'data murid.xlsx',
  options: { csrf?: boolean } = {}
) {
  let page = await visit(client, 'app', PAGE, cookieOf(session))
  // A member without the page (403) takes the token from the home page.
  if (!page.cookie('XSRF-TOKEN')) page = await visit(client, 'app', '/', cookieOf(session))
  const token = page.cookie('XSRF-TOKEN')?.value as string | undefined
  if (!token) throw new Error(`No CSRF cookie from ${PAGE} (status ${page.status()})`)
  const name = sessionCookieNames.app
  const sessionId = (page.cookie(name)?.value as string) ?? session.sessionId
  let request = client
    .post(path)
    .header('host', hosts.app)
    .withCookie(name, sessionId)
    .redirects(0)
    .withInertia()
  if (options.csrf !== false) request = request.header('x-csrf-token', token)
  request = file
    ? request.file('file', file, { filename: fileName, contentType: XLSX })
    : request.field('empty', '1')
  const response = await request
  return { response, session: { area: 'app', sessionId } as Session }
}

async function preview(client: ApiClient, session: Session, rows: Row[]) {
  const { response } = await upload(client, session, `${PAGE}/pratinjau`, await xlsx(rows))
  response.assertStatus(200)
  return response.body().props.report as Report
}

async function save(client: ApiClient, session: Session, rows: Row[]) {
  const { response } = await upload(client, session, PAGE, await xlsx(rows))
  response.assertStatus(200)
  return response.body().props.report as Report
}

function pupils(target: School) {
  return asSchool(target, () => Student.query().orderBy('id', 'asc'))
}

function addPupil(target: School, values: Partial<Student> & { name: string }) {
  return asSchool(target, () => Student.create({ gender: 'l', ...values }))
}

function enrolledClass(target: School, student: Student) {
  return asSchool(target, async () => {
    const rows = await Enrollment.query().where('student_id', student.id).whereNull('cancelled_at')
    return rows.map((row) => row.classId)
  })
}

const ofReason = (report: Report, reason: string) =>
  report.issues.filter((issue) => issue.reason === reason)

test.group('Students | import', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db('owner').truncate()
    await limiter.clear(['memory'])
    return cleanup
  })

  test('the page tells the operator the limits, the current year and whether classes exist', async ({
    client,
    assert,
  }) => {
    const { school: target, year } = await school()
    const operator = await signInAs(client, target)

    let page = await inertiaPage(client, operator, PAGE)
    assert.equal(page.body().component, 'students/import')
    assert.deepInclude(page.body().props, {
      maxRows: 2000,
      maxSizeMb: 2,
      currentYear: year.name,
      hasClasses: false,
      report: null,
    })
    await createClass(target, year, { name: '4A' })
    page = await inertiaPage(client, operator, PAGE)
    assert.isTrue(page.body().props.hasClasses)
  })

  test('the template has the Indonesian headings with * and a dated Indonesian file name', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const response = await visit(client, 'app', `${PAGE}/templat`, cookieOf(operator)).setup(
      (request) => {
        request.request.buffer(true).parse((res, callback) => {
          const chunks: Buffer[] = []
          res.on('data', (chunk: Buffer) => chunks.push(chunk))
          res.on('end', () => callback(null, Buffer.concat(chunks)))
        })
      }
    )
    response.assertStatus(200)
    assert.equal(response.header('content-type'), XLSX)
    assert.include(
      response.header('content-disposition'),
      `templat-impor-data-murid-${today().toISODate()}.xlsx`
    )
    const [heading] = await readSheet(response.body() as Buffer)
    assert.deepEqual(heading, HEADINGS)
  })

  test('teachers and principals cannot open, download, preview or save', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    for (const role of ['teacher', 'principal'] as const) {
      const member = await signInAs(client, target, role)
      for (const path of [PAGE, `${PAGE}/templat`]) {
        const page = await visit(client, 'app', path, cookieOf(member))
        assert.equal(page.status(), 403, `${role} GET ${path}`)
      }
      const file = await xlsx([['Ani', null, null, 'Perempuan']])
      for (const path of [`${PAGE}/pratinjau`, PAGE]) {
        // The CSRF token comes from the member's own session.
        let page = await visit(client, 'app', PAGE, cookieOf(member))
        if (!page.cookie('XSRF-TOKEN')) page = await visit(client, 'app', '/', cookieOf(member))
        const token = page.cookie('XSRF-TOKEN')?.value as string
        const sessionId = (page.cookie(sessionCookieNames.app)?.value as string) ?? member.sessionId
        const response = await client
          .post(path)
          .header('host', hosts.app)
          .header('x-csrf-token', token)
          .withCookie(sessionCookieNames.app, sessionId)
          .redirects(0)
          .file('file', file, { filename: 'murid.xlsx', contentType: XLSX })
        assert.equal(response.status(), 403, `${role} POST ${path}`)
      }
    }
    assert.lengthOf(await pupils(target), 0)
  })

  test('the preview counts adds, updates, unchanged and wrong rows and saves nothing', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    await addPupil(target, { name: 'Budi Santoso', nisn: '0012345678' })
    await addPupil(target, { name: 'Citra Lestari', nis: '4A-002', gender: 'p' })

    const report = await preview(client, operator, [
      ['Ani Wulandari', '0099999991', null, 'Perempuan', '31/01/2015', 'Islam'],
      ['Budi Santoso', '0012345678', null, 'Laki-laki', '02/02/2015'],
      ['Citra Lestari', null, '4a-002', 'Perempuan'],
      ['Dodi', '12345', null, 'Laki-laki'],
      ['E', null, null, 'Pria'],
    ])

    assert.isFalse(report.saved)
    assert.deepEqual(report.counts, { add: 1, update: 1, unchanged: 1, wrong: 2, placed: 0 })
    const nisn = report.issues.find((issue) => issue.row === 5)!
    assert.deepInclude(nisn, { column: 'NISN', kind: 'error', reason: 'digits' })
    assert.equal(nisn.message, t('students.import.reasons.digits', { length: 10 }))
    assert.sameMembers(
      report.issues.filter((issue) => issue.row === 6).map((issue) => issue.reason),
      ['name_format', 'not_in_list']
    )
    assert.lengthOf(await pupils(target), 2)
    assert.lengthOf(await db.connection('owner').from('student_data_logs'), 0)
  })

  test('saving adds and updates by NISN, NIS and name with birth date; empty cells keep values', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const budi = await addPupil(target, {
      name: 'Budi Santoso',
      nisn: '0012345678',
      religion: 'islam',
      address: 'Jalan Melati 1',
      parentWhatsapp: '+6281200000001',
    })
    const citra = await addPupil(target, { name: 'Citra Lestari', nis: '4A-002', gender: 'p' })
    const dewi = await addPupil(target, {
      name: 'Dewi  Anggraini',
      gender: 'p',
      birthDate: DateTime.fromISO('2015-03-04'),
    })

    const report = await save(client, operator, [
      // By NISN: the name is corrected, empty cells keep religion, address and number.
      ['Budi Santosa', 12345678, 'B-01', 'Laki-laki'],
      // By NIS (letter case ignored): the parent number is added.
      ['Citra Lestari', null, '4a-002', 'Perempuan', null, 'Kristen', 'Ibu Sari', '0812 3456 7890'],
      // By name (case and spaces ignored) and birth date.
      ['dewi anggraini', '0055555555', null, 'P', new Date(Date.UTC(2015, 2, 4))],
      // New.
      [
        'Eko Prasetyo',
        null,
        null,
        'Laki-laki',
        '05/06/2016',
        'Buddha',
        null,
        null,
        'Jalan Kenanga',
      ],
    ])

    assert.isTrue(report.saved)
    assert.deepEqual(report.counts, { add: 1, update: 3, unchanged: 0, wrong: 0, placed: 0 })
    const rows = await pupils(target)
    assert.lengthOf(rows, 4)
    const byId = new Map(rows.map((row) => [row.id, row]))
    assert.include(byId.get(budi.id)!.$attributes, {
      name: 'Budi Santosa',
      nisn: '0012345678',
      nis: 'B-01',
      religion: 'islam',
      address: 'Jalan Melati 1',
      parentWhatsapp: '+6281200000001',
    })
    assert.include(byId.get(citra.id)!.$attributes, {
      nis: '4A-002',
      religion: 'kristen',
      parentName: 'Ibu Sari',
      parentWhatsapp: '+6281234567890',
    })
    assert.include(byId.get(dewi.id)!.$attributes, { name: 'dewi anggraini', nisn: '0055555555' })
    const eko = rows.find((row) => row.name === 'Eko Prasetyo')!
    assert.equal(eko.birthDate!.toISODate(), '2016-06-05')
    assert.equal(eko.religion, 'buddha')

    // One group, one entry per pupil, the actor from the request, numbers masked.
    const logs = await db.connection('owner').from('student_data_logs').orderBy('id')
    assert.lengthOf(logs, 4)
    assert.lengthOf(new Set(logs.map((log) => log.group_id)), 1)
    assert.isString(logs[0].group_id)
    assert.isTrue(logs.every((log) => log.actor_user_id === operator.userId))
    assert.sameMembers(
      logs.map((log) => log.action),
      ['student.updated', 'student.updated', 'student.updated', 'student.created']
    )
    const citraLog = logs.find((log) => log.student_id === citra.id)!
    assert.equal(citraLog.changes.parentWhatsapp.to, '0812-****-7890')
    assert.notInclude(JSON.stringify(logs), '+62812')
  })

  test('refused rows: keys of two pupils, several name matches, duplicates in the file', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    await addPupil(target, { name: 'Budi', nisn: '0012345678' })
    await addPupil(target, { name: 'Citra', nis: 'C-1', nisn: '0011111111', gender: 'p' })
    await addPupil(target, { name: 'Hadi', nis: 'H-1' })
    for (const name of ['Rina', 'rina']) {
      await addPupil(target, { name, gender: 'p', birthDate: DateTime.fromISO('2015-01-01') })
    }

    const report = await save(client, operator, [
      ['Budi', '0012345678', 'H-1', 'Laki-laki'],
      ['Citra', '0022222222', 'C-1', 'Perempuan'],
      ['Rina', null, null, 'Perempuan', '01/01/2015'],
      ['Fajar', '0033333333', null, 'Laki-laki'],
      ['Fajar Dua', '0033333333', null, 'Laki-laki'],
      ['Gita', null, 'G-1', 'Perempuan'],
      ['Gita Dua', null, 'g-1', 'Perempuan'],
    ])

    assert.deepEqual(report.counts, { add: 0, update: 0, unchanged: 0, wrong: 7, placed: 0 })
    assert.deepEqual(
      ofReason(report, 'keys_conflict').map((issue) => [issue.row, issue.column]),
      [[2, 'NIS']]
    )
    assert.deepInclude(ofReason(report, 'nisn_differs')[0], { row: 3, column: 'NISN' })
    assert.deepInclude(ofReason(report, 'several_matches')[0], { row: 4, column: 'Nama' })
    assert.deepEqual(
      ofReason(report, 'duplicate_in_file').map((issue) => [issue.row, issue.column]),
      [
        [5, 'NISN'],
        [6, 'NISN'],
        [7, 'NIS'],
        [8, 'NIS'],
      ]
    )
    assert.lengthOf(await pupils(target), 5)
    assert.lengthOf(await db.connection('owner').from('student_data_logs'), 0)
  })

  test('Kelas places only pupils without a class this year; another class is a warning', async ({
    client,
    assert,
  }) => {
    const { school: target, year } = await school()
    const operator = await signInAs(client, target)
    const classA = await createClass(target, year, { name: '4A' })
    const classB = await createClass(target, year, { name: '4B' })
    const placed = await addPupil(target, { name: 'Budi', nisn: '0012345678' })
    await asSchool(target, () =>
      enrol({ studentId: placed.id, classId: classB.id, startedOn: year.startsOn })
    )
    const waiting = await addPupil(target, { name: 'Citra', nisn: '0011111111', gender: 'p' })

    const report = await save(client, operator, [
      ['Budi', '0012345678', null, 'Laki-laki', null, null, null, null, null, '4A'],
      ['Citra', '0011111111', null, 'Perempuan', null, null, null, null, null, ' 4a '],
      ['Dodi', null, null, 'Laki-laki', null, null, null, null, null, '4A'],
      ['Eka', null, null, 'Perempuan', null, null, null, null, null, '9Z'],
    ])

    assert.deepEqual(report.counts, { add: 1, update: 1, unchanged: 1, wrong: 1, placed: 2 })
    assert.deepInclude(ofReason(report, 'class_differs')[0], {
      row: 2,
      column: 'Kelas',
      kind: 'warning',
      message: t('students.import.reasons.class_differs', { name: '4B', year: year.name }),
    })
    assert.deepInclude(ofReason(report, 'class_not_found')[0], { row: 5, kind: 'error' })
    assert.deepEqual(await enrolledClass(target, placed), [classB.id])
    assert.deepEqual(await enrolledClass(target, waiting), [classA.id])
    const rows = await pupils(target)
    const dodi = rows.find((row) => row.name === 'Dodi')!
    assert.deepEqual(await enrolledClass(target, dodi), [classA.id])

    // The enrolment starts today (the year has started) and is in the same log group.
    const enrollment = await asSchool(target, () =>
      Enrollment.query().where('student_id', dodi.id).firstOrFail()
    )
    assert.equal(enrollment.startedOn.toISODate(), today().toISODate())
    const logs = await db.connection('owner').from('student_data_logs').whereNotNull('group_id')
    assert.lengthOf(new Set(logs.map((log) => log.group_id)), 1)
    assert.sameMembers(
      logs.map((log) => log.action),
      ['student.created', 'enrollment.created', 'enrollment.created']
    )
  })

  test('without a current school year Kelas is a warning and the pupil is still saved', async ({
    client,
    assert,
  }) => {
    const target = await createSchool('SD Tanpa Tahun')
    const operator = await signInAs(client, target)
    const report = await save(client, operator, [
      ['Ani', null, null, 'Perempuan', null, null, null, null, null, '4A'],
    ])
    assert.deepEqual(report.counts, { add: 1, update: 0, unchanged: 0, wrong: 0, placed: 0 })
    assert.deepInclude(report.issues[0], { reason: 'no_current_year', kind: 'warning' })
    assert.lengthOf(await pupils(target), 1)
  })

  test("another school's pupils never match and stay untouched", async ({ client, assert }) => {
    const { school: mine } = await school('SD Uji A')
    const { school: other } = await school('SD Uji B')
    const theirs = await addPupil(other, {
      name: 'Budi',
      nisn: '0012345678',
      nis: 'B-1',
      birthDate: DateTime.fromISO('2015-01-01'),
    })
    const operator = await signInAs(client, mine)

    const report = await save(client, operator, [
      ['Budi', '0012345678', 'B-1', 'Laki-laki', '01/01/2015', 'Islam'],
    ])
    assert.deepEqual(report.counts, { add: 1, update: 0, unchanged: 0, wrong: 0, placed: 0 })
    assert.lengthOf(await pupils(mine), 1)
    const [still] = await pupils(other)
    assert.equal(still.id, theirs.id)
    assert.isNull(still.religion)
  })

  test('a file that is not an xlsx or is missing goes back with a message on file', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)

    const csv = Buffer.from('Nama;Jenis Kelamin\r\nAni;Perempuan\r\n')
    let { response, session } = await upload(client, operator, `${PAGE}/pratinjau`, csv, 'a.xlsx')
    assert.equal(response.header('location'), PAGE)
    let page = await inertiaPage(client, session, PAGE)
    assert.equal(page.body().props.errors.file, t('students.import.file_errors.not_xlsx'))
    ;({ response, session } = await upload(client, operator, PAGE, null))
    page = await inertiaPage(client, session, PAGE)
    assert.equal(page.body().props.errors.file, t('students.import.file_errors.file_required'))
    const missing = await xlsx([['Ani']], ['Nama'])
    ;({ session } = await upload(client, operator, PAGE, missing))
    page = await inertiaPage(client, session, PAGE)
    assert.equal(
      page.body().props.errors.file,
      t('students.import.file_errors.missing_columns', { columns: 'Jenis Kelamin' })
    )
    assert.lengthOf(await pupils(target), 0)
  })

  test('a POST that is not multipart goes back with file_required instead of failing', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const sessions = await app.container.make(SessionCollection)
    for (const [path, send] of [
      [`${PAGE}/pratinjau`, 'json'],
      [PAGE, 'json'],
      [PAGE, 'form'],
    ] as const) {
      const page = await visit(client, 'app', PAGE, cookieOf(operator))
      const token = page.cookie('XSRF-TOKEN')?.value as string
      const name = sessionCookieNames.app
      const sessionId = (page.cookie(name)?.value as string) ?? operator.sessionId
      const request = client
        .post(path)
        .header('host', hosts.app)
        .header('x-csrf-token', token)
        .withCookie(name, sessionId)
        .redirects(0)
        .withInertia()
      const body = { file: 'Ani;Perempuan', name: 'Ani Rahasia', nisn: '0099999999' }
      const response = await (send === 'json' ? request.json(body) : request.form(body))
      assert.equal(response.header('location'), PAGE, `${path} ${send}`)
      // Only the error is flashed: none of the posted fields reach the session.
      const stored = JSON.stringify(await sessions.get(sessionId))
      assert.include(stored, 'inputErrorsBag', `${path} ${send}`)
      for (const value of ['Ani;Perempuan', 'Ani Rahasia', '0099999999']) {
        assert.notInclude(stored, value, `${path} ${send}`)
      }
      const after = await inertiaPage(client, { area: 'app', sessionId } as Session, PAGE)
      assert.equal(after.body().props.errors.file, t('students.import.file_errors.file_required'))
    }
    assert.lengthOf(await pupils(target), 0)
  })

  test('a preview or save without the CSRF token is refused and saves nothing', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const file = await xlsx([['Ani', null, null, 'Perempuan']])
    for (const path of [`${PAGE}/pratinjau`, PAGE]) {
      const { response } = await upload(client, operator, path, file, 'data.xlsx', {
        csrf: false,
      })
      // Shield sends the form back (no Referer here, so the home page).
      assert.equal(response.status(), 302, path)
      assert.equal(response.header('location'), '/', path)
    }
    assert.lengthOf(await pupils(target), 0)
    assert.lengthOf(await db.connection('owner').from('student_data_logs'), 0)
    assert.lengthOf(await db.connection('owner').from('enrollments'), 0)
  })

  test('a parent name may carry a comma; a wrong one has its own reason', async ({
    client,
    assert,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const report = await preview(client, operator, [
      ['Ani', null, null, 'Perempuan', null, null, 'Ahmad, S.Pd.'],
      ['Budi', null, null, 'Laki-laki', null, null, 'Ayah 2'],
      ['C, D', null, null, 'Laki-laki'],
    ])
    assert.deepEqual(report.counts, { add: 1, update: 0, unchanged: 0, wrong: 2, placed: 0 })
    assert.deepEqual(
      report.issues.map((issue) => [issue.row, issue.column, issue.reason]),
      [
        [3, 'Nama Orang Tua/Wali', 'parent_name_format'],
        [4, 'Nama', 'name_format'],
      ]
    )
    assert.equal(report.issues[0].message, t('students.import.reasons.parent_name_format'))
    assert.notEqual(
      t('students.import.reasons.parent_name_format'),
      t('students.import.reasons.name_format')
    )
  })

  test('no temporary upload file is left behind, also when the request is refused', async ({
    client,
    assert,
    cleanup,
  }) => {
    const { school: target } = await school()
    const operator = await signInAs(client, target)
    const teacher = await signInAs(client, target, 'teacher')
    // A temporary folder of its own: other programs (Docker's runc) write to the shared one.
    const sharedTmp = process.env.TMPDIR
    const ownTmp = await mkdtemp(join(tmpdir(), 'sigrak-import-'))
    cleanup(async () => {
      if (sharedTmp === undefined) delete process.env.TMPDIR
      else process.env.TMPDIR = sharedTmp
      await rm(ownTmp, { recursive: true, force: true })
    })
    process.env.TMPDIR = ownTmp
    assert.equal(tmpdir(), ownTmp)
    const file = await xlsx([['Ani', null, null, 'Perempuan']])
    await preview(client, operator, [['Ani', null, null, 'Perempuan']])
    await save(client, operator, [['Ani', null, null, 'Perempuan']])
    await upload(client, operator, PAGE, Buffer.from('bukan excel'), 'a.xlsx')
    // Over 2 MB: refused while streaming, nothing written.
    const big = Buffer.concat([file, Buffer.alloc(3 * 1024 * 1024)])
    let { response, session } = await upload(client, operator, `${PAGE}/pratinjau`, big)
    assert.equal(response.header('location'), PAGE)
    const page = await inertiaPage(client, session, PAGE)
    assert.equal(
      page.body().props.errors.file,
      t('students.import.file_errors.too_large', { max_mb: 2 })
    )
    // A teacher's POST is refused before the body is read.
    ;({ response } = await upload(client, teacher, PAGE, file))
    assert.equal(response.status(), 403)
    // Past the hourly limit the request is refused before the body is read.
    for (let sent = 0; sent < 60; sent++) await upload(client, operator, PAGE, null)
    ;({ response } = await upload(client, operator, PAGE, file))
    // The web throttle answers with a redirect back and its message.
    assert.equal(response.status(), 302)
    assert.deepEqual(await readdir(ownTmp), [])
    assert.lengthOf(await pupils(target), 1)
  })

  test('pupils who left the school are not placed; NISN or NIS differing from the match is refused', async ({
    client,
    assert,
  }) => {
    const { school: target, year } = await school()
    const previous = await createYear(target, startYear() - 1)
    const operator = await signInAs(client, target)
    const classA = await createClass(target, year, { name: '4A' })
    const classB = await createClass(target, year, { name: '4B' })
    const earlier = await createClass(target, previous, { name: '3A' })
    const budi = await addPupil(target, { name: 'Budi', nisn: '0012345678' })
    const dani = await addPupil(target, { name: 'Dani', nisn: '0033333333' })
    const eka = await addPupil(target, { name: 'Eka', nisn: '0044444444', gender: 'p' })
    await asSchool(target, async () => {
      // Left this year.
      await enrol({ studentId: budi.id, classId: classA.id, startedOn: year.startsOn })
      await endEnrollment({ studentId: budi.id, endedOn: year.startsOn, reason: 'transferred_out' })
      // Left last year.
      await enrol({ studentId: dani.id, classId: earlier.id, startedOn: previous.startsOn })
      await endEnrollment({ studentId: dani.id, endedOn: previous.startsOn, reason: 'left' })
      // Promotion recorded ahead of time: still in 4B this year.
      await enrol({ studentId: eka.id, classId: classB.id, startedOn: year.startsOn })
      await endEnrollment({ studentId: eka.id, endedOn: year.endsOn, reason: 'promoted' })
    })
    await addPupil(target, { name: 'Citra', nis: 'C-1', nisn: '0011111111', gender: 'p' })
    const born = DateTime.fromISO('2015-01-01')
    await addPupil(target, { name: 'Fajar', nisn: '0055555555', birthDate: born })
    await addPupil(target, { name: 'Gita', nis: 'G-1', gender: 'p', birthDate: born })

    const kelas = (name: string, nisn: string, gender: string) =>
      [name, nisn, null, gender, null, null, null, null, null, '4A'] as Row
    const report = await save(client, operator, [
      kelas('Budi', '0012345678', 'Laki-laki'),
      kelas('Dani', '0033333333', 'Laki-laki'),
      kelas('Eka', '0044444444', 'Perempuan'),
      ['Citra', '0022222222', 'c-1', 'Perempuan'],
      ['Fajar', '0066666666', null, 'Laki-laki', '01/01/2015'],
      ['Gita', null, 'G-2', 'Perempuan', '01/01/2015'],
    ])

    assert.deepEqual(
      ofReason(report, 'left_school').map((issue) => [issue.row, issue.column, issue.kind]),
      [
        [2, 'Kelas', 'warning'],
        [3, 'Kelas', 'warning'],
      ]
    )
    assert.equal(
      ofReason(report, 'left_school')[0].message,
      t('students.import.reasons.left_school')
    )
    // The way back in is the entering draft on the pupil's page (D-695).
    assert.include(t('students.import.reasons.left_school'), 'draf masuk')
    assert.deepInclude(ofReason(report, 'class_differs')[0], { row: 4, kind: 'warning' })
    assert.deepEqual(
      ofReason(report, 'nisn_differs').map((issue) => [issue.row, issue.column]),
      [
        [5, 'NISN'],
        [6, 'NISN'],
      ]
    )
    assert.deepInclude(ofReason(report, 'nis_differs')[0], { row: 7, column: 'NIS', kind: 'error' })
    assert.lengthOf(ofReason(report, 'keys_conflict'), 0)
    assert.deepEqual(report.counts, { add: 0, update: 0, unchanged: 3, wrong: 3, placed: 0 })
    for (const pupil of [budi, dani, eka]) {
      const enrollments = await asSchool(target, () =>
        Enrollment.query().where('student_id', pupil.id)
      )
      assert.lengthOf(enrollments, 1, pupil.name)
    }
  })

  test('graduation in an earlier year counts as leaving; graduation this year keeps the class', async ({
    client,
    assert,
  }) => {
    const { school: target, year } = await school()
    const previous = await createYear(target, startYear() - 1)
    const operator = await signInAs(client, target)
    await createClass(target, year, { name: '4A' })
    const classB = await createClass(target, year, { name: '6B' })
    const earlier = await createClass(target, previous, { name: '6A' })
    const hana = await addPupil(target, { name: 'Hana', nisn: '0077777777', gender: 'p' })
    const imam = await addPupil(target, { name: 'Imam', nisn: '0088888888' })
    await asSchool(target, async () => {
      // Graduated last year.
      await enrol({ studentId: hana.id, classId: earlier.id, startedOn: previous.startsOn })
      await endEnrollment({ studentId: hana.id, endedOn: previous.endsOn, reason: 'graduated' })
      // Graduation recorded in the current year: still in 6B this year.
      await enrol({ studentId: imam.id, classId: classB.id, startedOn: year.startsOn })
      await endEnrollment({ studentId: imam.id, endedOn: year.startsOn, reason: 'graduated' })
    })

    const report = await save(client, operator, [
      ['Hana', '0077777777', null, 'Perempuan', null, null, null, null, null, '4A'],
      ['Imam', '0088888888', null, 'Laki-laki', null, null, null, null, null, '4A'],
    ])

    assert.deepEqual(
      report.issues.map((issue) => [issue.row, issue.reason, issue.kind]),
      [
        [2, 'left_school', 'warning'],
        [3, 'class_differs', 'warning'],
      ]
    )
    assert.deepEqual(report.counts, { add: 0, update: 0, unchanged: 2, wrong: 0, placed: 0 })
    assert.deepEqual(await enrolledClass(target, hana), [earlier.id])
    assert.deepEqual(await enrolledClass(target, imam), [classB.id])
  })

  test('a pupil who left before the first day is not placed; entering again undoes that', async ({
    client,
    assert,
  }) => {
    // The planned start lies in next year, so the season does not matter.
    const { school: target, year } = await school()
    const previous = await createYear(target, startYear() - 1)
    const next = await createYear(target, startYear() + 1)
    const operator = await signInAs(client, target)
    const { user: principal } = await createMember(target, 'principal')
    const classA = await createClass(target, year, { name: '4A' })
    const earlier = await createClass(target, previous, { name: '3A' })
    const later = await createClass(target, next, { name: '5A', grade: 5 })

    const names = ['Baru', 'Naik', 'Kembali', 'Keliru'] as const
    const nisnOf = (name: (typeof names)[number]) => `009999999${names.indexOf(name)}`
    const added = new Map<string, Student>()
    for (const name of names) {
      const student = await addPupil(target, { name, nisn: nisnOf(name) })
      added.set(name, student)
      await asSchool(target, async () => {
        if (name === 'Naik') {
          await enrol({ studentId: student.id, classId: earlier.id, startedOn: previous.startsOn })
          await endEnrollment({
            studentId: student.id,
            endedOn: previous.endsOn,
            reason: 'promoted',
          })
        }
        await enrol({ studentId: student.id, classId: later.id, startedOn: next.startsOn })
      })
    }
    // In a closed year Naik's old enrolment stays "promoted"; only the plan is cancelled.
    await db
      .connection('owner')
      .from('academic_years')
      .where('id', previous.id)
      .update({ closed_at: new Date() })
    const decide = async (name: string, input: Parameters<typeof prepareMovement>[1]) => {
      const { publicId } = added.get(name)!
      const draft = await asSchool(target, () => prepareMovement(publicId, input), operator.userId)
      await asSchool(target, () => applyMovement(draft.publicId, draft.revision), principal.id)
    }
    for (const name of ['Baru', 'Naik', 'Kembali']) {
      await decide(name, { kind: 'leave', reason: 'left', submit: true })
    }
    await decide('Kembali', {
      kind: 'enter',
      class: classA.publicId,
      effectiveOn: today(),
      submit: true,
    })
    await decide('Keliru', { kind: 'wrong_input', submit: true })

    const rows = names.map(
      (name) => [name, nisnOf(name), null, 'Laki-laki', null, null, null, null, null, '4A'] as Row
    )
    for (const run of [preview, save]) {
      const report = await run(client, operator, rows)
      assert.deepEqual(
        report.issues.map((issue) => [issue.row, issue.column, issue.reason, issue.kind]),
        [
          [2, 'Kelas', 'left_school', 'warning'],
          [3, 'Kelas', 'left_school', 'warning'],
        ]
      )
      // Only the pupil of "Salah input" is placed, as before.
      assert.deepEqual(report.counts, { add: 0, update: 1, unchanged: 3, wrong: 0, placed: 1 })
    }
    const placed = async (name: string) => enrolledClass(target, added.get(name)!)
    assert.deepEqual(await placed('Baru'), [])
    assert.deepEqual(await placed('Naik'), [earlier.id])
    assert.deepEqual(await placed('Kembali'), [classA.id])
    assert.deepEqual(await placed('Keliru'), [classA.id])
  })

  test('a pupil who comes back next year is not placed earlier; one promoted ahead still is', async ({
    client,
    assert,
  }) => {
    const { school: target, year } = await school()
    const previous = await createYear(target, startYear() - 1)
    const next = await createYear(target, startYear() + 1)
    const operator = await signInAs(client, target)
    const { user: principal } = await createMember(target, 'principal')
    const classA = await createClass(target, year, { name: '4A' })
    const earlier = await createClass(target, previous, { name: '3A' })
    const later = await createClass(target, next, { name: '5A', grade: 5 })

    /** How last year ended, and whether a draft or the service writes next year's class. */
    const cases = [
      { name: 'Keluar', ended: 'left', draft: true },
      { name: 'Langsung', ended: 'transferred_out', draft: false },
      { name: 'Pertama', ended: null, draft: true },
      { name: 'Naik', ended: 'promoted', draft: false },
    ] as const
    const added = new Map<string, Student>()
    for (const [index, { name, ended, draft }] of cases.entries()) {
      const student = await addPupil(target, { name, nisn: `008888888${index}` })
      added.set(name, student)
      const studentId = student.id
      await asSchool(target, async () => {
        if (!ended) return
        await enrol({ studentId, classId: earlier.id, startedOn: previous.startsOn })
        await endEnrollment({ studentId, endedOn: previous.endsOn, reason: ended })
      })
      if (!draft) {
        await asSchool(target, () =>
          enrol({ studentId, classId: later.id, startedOn: next.startsOn })
        )
        continue
      }
      const entering = await asSchool(
        target,
        () =>
          prepareMovement(student.publicId, {
            kind: 'enter',
            class: later.publicId,
            effectiveOn: next.startsOn,
            submit: true,
          }),
        operator.userId
      )
      await asSchool(target, () => applyMovement(entering.publicId, 1), principal.id)
    }

    const rows = [...added.values()].map(
      ({ name, nisn }) => [name, nisn, null, 'Laki-laki', null, null, null, null, null, '4A'] as Row
    )
    for (const run of [preview, save]) {
      const report = await run(client, operator, rows)
      assert.deepEqual(
        report.issues.map((issue) => [issue.row, issue.column, issue.reason, issue.kind]),
        [2, 3, 4].map((row) => [row, 'Kelas', 'left_school', 'warning'])
      )
      assert.deepEqual(report.counts, { add: 0, update: 1, unchanged: 3, wrong: 0, placed: 1 })
    }
    const placed = async (name: string) => enrolledClass(target, added.get(name)!)
    assert.deepEqual(await placed('Keluar'), [earlier.id, later.id])
    assert.deepEqual(await placed('Langsung'), [earlier.id, later.id])
    assert.deepEqual(await placed('Pertama'), [later.id])
    assert.sameMembers(await placed('Naik'), [earlier.id, later.id, classA.id])
  })

  test('a leaving applied while the import saves is not overrun', async ({ client, assert }) => {
    const { school: target, year } = await school()
    const next = await createYear(target, startYear() + 1)
    const operator = await signInAs(client, target)
    const { user: principal } = await createMember(target, 'principal')
    await createClass(target, year, { name: '4A' })
    const later = await createClass(target, next, { name: '5A', grade: 5 })
    const lala = await addPupil(target, { name: 'Lala', nisn: '0077777771' })
    await asSchool(target, () =>
      enrol({ studentId: lala.id, classId: later.id, startedOn: next.startsOn })
    )
    const row: Row = ['Lala', '0077777771', null, 'Laki-laki', ...Array<null>(5).fill(null), '4A']
    // Before the leaving the import would place the pupil.
    const before = await preview(client, operator, [row])
    assert.equal(before.counts.placed, 1)
    assert.deepEqual(before.issues, [])
    const draft = await asSchool(
      target,
      () => prepareMovement(lala.publicId, { kind: 'leave', reason: 'left', submit: true }),
      operator.userId
    )

    // *Tetapkan* stays uncommitted until the import, its rows checked, waits for the pupil.
    const applied = Promise.withResolvers<void>()
    const released = Promise.withResolvers<void>()
    const deciding = asSchool(
      target,
      () =>
        tenantTransaction(async () => {
          await applyMovement(draft.publicId, draft.revision)
          applied.resolve()
          await released.promise
        }),
      principal.id
    )
    await Promise.race([applied.promise, deciding])
    const saving = save(client, operator, [row])
    let waiting = 0
    for (let tries = 0; tries < 250 && waiting === 0; tries += 1) {
      await new Promise((resolve) => setTimeout(resolve, 20))
      const result = await db.connection('owner').rawQuery(
        `SELECT count(*)::int AS waiting FROM pg_stat_activity
          WHERE datname = current_database() AND wait_event_type = 'Lock'`
      )
      waiting = result.rows[0].waiting
    }
    released.resolve()
    const [report] = await Promise.all([saving, deciding])
    assert.equal(waiting, 1)

    assert.deepEqual(
      report.issues.map((issue) => [issue.row, issue.column, issue.reason, issue.kind]),
      [[2, 'Kelas', 'left_school', 'warning']]
    )
    assert.deepEqual(report.counts, { add: 0, update: 0, unchanged: 1, wrong: 0, placed: 0 })
    assert.deepEqual(await enrolledClass(target, lala), [])
  })
})

test.group('Students | database clashes and class deletion', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('NISN and NIS clashes become field reasons without the database detail', async ({
    assert,
  }) => {
    const target = await createSchool('SD Uji')
    await addPupil(target, { name: 'Budi', nisn: '0012345678', nis: 'B-1' })
    for (const [values, reason, field] of [
      [{ nisn: '0012345678' }, 'nisn_taken', 'nisn'],
      [{ nis: 'b-1' }, 'nis_taken', 'nis'],
    ] as const) {
      try {
        await addPupil(target, { name: 'Lain', ...values })
        assert.fail('expected a clash')
      } catch (error) {
        const mapped = studentDbError(error)
        assert.instanceOf(mapped, StudentRuleError)
        assert.equal((mapped as StudentRuleError).reason, reason)
        assert.equal((mapped as StudentRuleError).field, field)
        assert.equal(
          t((mapped as StudentRuleError).key),
          t(`students.errors.${reason}`),
          'has a message'
        )
      }
    }
    // An unmapped error passes up without the row values PostgreSQL puts in `detail`.
    try {
      await addPupil(target, { name: 'Lain', nisn: '123' })
      assert.fail('expected a CHECK violation')
    } catch (error) {
      const passed = studentDbError(error) as { detail?: string; constraint?: string }
      assert.equal(passed.constraint, 'students_nisn_check')
      assert.notProperty(passed, 'detail')
    }
  })

  test('a class with enrolments is refused with class_has_enrollments', async ({ assert }) => {
    const target = await createSchool('SD Uji')
    const year: AcademicYear = await createYear(target, startYear())
    const schoolClass: SchoolClass = await createClass(target, year, { name: '4A' })
    const pupil = await addPupil(target, { name: 'Budi' })
    await asSchool(target, () =>
      enrol({ studentId: pupil.id, classId: schoolClass.id, startedOn: year.startsOn })
    )
    try {
      await asSchool(target, () => deleteClass(schoolClass, year))
      assert.fail('expected a refusal')
    } catch (error) {
      assert.instanceOf(error, SchoolYearRuleError)
      assert.equal((error as SchoolYearRuleError).key, 'students.errors.class_has_enrollments')
    }
    assert.lengthOf(await db.connection('owner').from('classes').where('id', schoolClass.id), 1)
  })
})
