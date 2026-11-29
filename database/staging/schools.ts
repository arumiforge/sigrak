import { createHash, randomBytes, randomUUID } from 'node:crypto'
import type { DateTime } from 'luxon'
import { ClassSubjects } from '../../app/school_year/class_subjects.js'
import type { GradeSubject } from '../../app/curriculum/subjects_for_grade.js'
import {
  addCount,
  dice,
  insertCount,
  insertRows,
  type SchoolRole,
  type SchoolState,
  type SeedContext,
  type SeededSchool,
} from './context.js'
import type { Dice } from './random.js'
import {
  demoEmail,
  fakeNip,
  fakeNpsn,
  personName,
  schoolName,
  syntheticAddress,
  syntheticEmail,
} from './names.js'

/**
 * Schools, their people and their school years (RS-31): synthetic
 * schools over real regencies (Jawa Tengah heavy), each full, partial
 * or empty; principals, operators, homeroom and subject teachers;
 * three school years for the full schools with classes and teaching
 * assignments; pending invitations; unconfirmed emails; trials that
 * run, ended or were extended; pengawas with approved and pending
 * assignments.
 */

/** Regencies and their weight; codes are real Kemendagri codes from the regions table. */
const REGENCIES: [string, number][] = [
  ['33.19', 10], // Kudus
  ['33.18', 9], // Pati
  ['33.20', 8], // Jepara
  ['33.74', 6], // Kota Semarang
  ['33.21', 5], // Demak
  ['33.15', 4], // Grobogan
  ['33.22', 4], // Kabupaten Semarang
  ['33.72', 3], // Kota Surakarta
  ['33.17', 2], // Rembang
  ['34.04', 4], // Sleman
  ['34.02', 3], // Bantul
  ['35.78', 4], // Kota Surabaya
  ['35.07', 3], // Kabupaten Malang
  ['32.73', 3], // Kota Bandung
  ['32.01', 3], // Kabupaten Bogor
  ['52.03', 2], // Lombok Timur
  ['73.71', 2], // Kota Makassar
]

interface RegencyRow {
  id: number
  code: string
  provinceId: number
  provinceName: string
  districts: { id: number; name: string }[]
}

/** Religions a full school has a teacher for, with the chance it has one. */
const RELIGION_TEACHER_CHANCE: Record<string, number> = {
  islam: 1,
  christian: 0.5,
  catholic: 0.2,
  hindu: 0.05,
  buddhist: 0.05,
  confucian: 0.02,
}

export async function seedSchools(ctx: SeedContext) {
  const d = dice(ctx, 'schools')
  const regencies = await loadRegencies(ctx)
  if (regencies.length === 0) throw new Error('No regencies in the regions table')
  const kudus = regencies.find((row) => row.code === '33.19') ?? regencies[0]
  const weights = regencies.map(
    (row) => [row, REGENCIES.find(([code]) => code === row.code)?.[1] ?? 1] as const
  )

  const plans: Omit<SeededSchool, 'id'>[] = []
  const rows: Record<string, unknown>[] = []
  const serialPerDistrict = new Map<string, number>()
  for (let index = 0; index < ctx.scale.schools; index++) {
    // The first two are the demo SD and MI in Kudus; then a partial and an empty school.
    const regency = index < 2 ? kudus : d.weighted(weights)
    const level: 'sd' | 'mi' =
      index === 1 ? 'mi' : index === 0 ? 'sd' : d.chance(ctx.scale.miShare) ? 'mi' : 'sd'
    const state: SchoolState =
      index < 2
        ? 'full'
        : index === 2
          ? 'partial'
          : index === 3
            ? 'empty'
            : d.weighted<SchoolState>([
                ['full', 55],
                ['partial', 30],
                ['empty', 15],
              ])
    const district = regency.districts.length > 0 ? d.pick(regency.districts) : null
    // A few schools never filled in their kecamatan (an incomplete record).
    const keepDistrict = index < 4 || d.chance(0.92)
    const key = `${level}:${district?.id ?? regency.id}`
    const serial = (serialPerDistrict.get(key) ?? 0) + 1
    serialPerDistrict.set(key, serial)
    const name = schoolName(d, level, serial, district?.name ?? 'Kota')
    const created = ctx.now.minus({
      days:
        state === 'full' ? d.int(200, 420) : state === 'partial' ? d.int(30, 200) : d.int(1, 25),
    })
    const trial = schoolTrial(d, state, ctx.now)
    rows.push({
      name,
      npsn: index < 4 || d.chance(0.85) ? fakeNpsn(index + 1) : null,
      level,
      region_id: regency.id,
      district_id: keepDistrict ? (district?.id ?? null) : null,
      district: keepDistrict ? (district?.name ?? null) : null,
      address: syntheticAddress(d, district?.name ?? null),
      region_source: 'staff_manual',
      region_checked_at: state === 'empty' ? null : created.toJSDate(),
      trial_days: trial.days,
      trial_extended_until: trial.extendedUntil?.toJSDate() ?? null,
      created_at: created.toJSDate(),
      updated_at: created.toJSDate(),
    })
    plans.push({
      name,
      level,
      state,
      regencyId: regency.id,
      regencyCode: regency.code,
      districtId: keepDistrict ? (district?.id ?? null) : null,
      provinceId: regency.provinceId,
      provinceName: regency.provinceName,
      members: [],
      spareTeacherIds: [],
      yearIds: new Map(),
      currentClasses: [],
    })
  }
  const ids = await insertRows(ctx.owner, 'schools', rows)
  ctx.schools = plans.map((plan, index) => ({ ...plan, id: ids[index] }))
  addCount(ctx, 'schools', ids.length)
  for (const state of ['full', 'partial', 'empty'] as const) {
    addCount(ctx, `schools (${state})`, ctx.schools.filter((s) => s.state === state).length)
  }
  addCount(ctx, 'provinces with schools', new Set(ctx.schools.map((s) => s.provinceId)).size)
  addCount(ctx, 'regencies with schools', new Set(ctx.schools.map((s) => s.regencyId)).size)
}

/** Pilot schools with a long school trial, extensions, and the default for the rest. */
function schoolTrial(d: Dice, state: SchoolState, now: DateTime) {
  if (state === 'full' && d.chance(0.6)) return { days: 365, extendedUntil: null }
  if (state === 'partial' && d.chance(0.3)) {
    return { days: null, extendedUntil: now.plus({ days: d.int(5, 40) }) }
  }
  if (d.chance(0.05)) return { days: null, extendedUntil: now.minus({ days: d.int(3, 30) }) }
  if (d.chance(0.08)) return { days: 30, extendedUntil: null }
  return { days: null, extendedUntil: null }
}

async function loadRegencies(ctx: SeedContext): Promise<RegencyRow[]> {
  const codes = REGENCIES.map(([code]) => code)
  const regencies = (await ctx.owner
    .from('regions as r')
    .join('regions as p', 'p.id', 'r.parent_id')
    .whereIn('r.kemendagri_code', codes)
    .where('r.level', 'regency')
    .where('r.status', 'active')
    .orderBy('r.kemendagri_code')
    .select('r.id', 'r.kemendagri_code as code', 'p.id as province_id', 'p.name as province')) as {
    id: number
    code: string
    province_id: number
    province: string
  }[]
  const districts = (await ctx.owner
    .from('regions')
    .whereIn(
      'parent_id',
      regencies.map((row) => row.id)
    )
    .where('level', 'district')
    .where('status', 'active')
    .orderBy('kemendagri_code')
    .select('id', 'name', 'parent_id')) as { id: number; name: string; parent_id: number }[]
  return regencies.map((row) => ({
    id: Number(row.id),
    code: row.code,
    provinceId: Number(row.province_id),
    provinceName: row.province,
    districts: districts
      .filter((district) => Number(district.parent_id) === Number(row.id))
      .map((district) => ({ id: Number(district.id), name: district.name })),
  }))
}

/* ----------------------------------------------------------------------
 * People, school years, classes, teaching assignments
 * -------------------------------------------------------------------- */

interface PlannedUser {
  role: SchoolRole
  name: string
  email: string
  nip: string | null
  verified: boolean
  trialStartedAt: DateTime | null
  trialDays: number | null
  startedOn: DateTime
  ended: boolean
  /** Set for teachers: what they teach. */
  duty: 'homeroom' | 'subject' | 'spare' | null
  /** Subject key for subject teachers. */
  subjectKey?: string
  demoKey?: string
}

interface PlannedClass {
  grade: number
  name: string
  artBranch: string | null
  homeroomIndex: number | null
}

const subjectCache = new Map<string, GradeSubject[]>()

async function subjectsFor(school: SeededSchool, schoolYear: string, grade: number) {
  const key = `${school.level}:${school.provinceName}:${schoolYear}:${grade}`
  let found = subjectCache.get(key)
  if (!found) {
    const list = await new ClassSubjects().forGrade(
      { level: school.level, regionProvince: school.provinceName },
      schoolYear,
      grade
    )
    found = list.subjects
    subjectCache.set(key, found)
  }
  return found
}

export function subjectKeyOf(subject: GradeSubject) {
  if (subject.defaultTeacher === 'class_teacher') return null
  return subject.religion ? `religion:${subject.religion}` : subject.code
}

/** Demo logins at the first four schools (documented in docs/drafts/staging-data.md). */
const DEMO_AT: Record<number, { role: SchoolRole; duty?: PlannedUser['duty']; key: string }[]> = {
  0: [
    { role: 'principal', key: 'kepala-sekolah' },
    { role: 'operator', key: 'operator' },
    { role: 'teacher', duty: 'homeroom', key: 'guru-kelas' },
    { role: 'teacher', duty: 'subject', key: 'guru-mapel' },
  ],
  1: [
    { role: 'principal', key: 'kepala-madrasah' },
    { role: 'teacher', duty: 'homeroom', key: 'guru-mi' },
  ],
  2: [
    { role: 'operator', key: 'operator-sekolah-baru' },
    { role: 'teacher', duty: 'homeroom', key: 'guru-uji-coba-habis' },
  ],
  3: [{ role: 'principal', key: 'kepala-sekolah-kosong' }],
}

const DEMO_LABELS: Record<string, string> = {
  'kepala-sekolah': 'Kepala sekolah (SD lengkap)',
  'operator': 'Operator (SD lengkap)',
  'guru-kelas': 'Guru kelas / wali kelas (SD lengkap)',
  'guru-mapel': 'Guru mata pelajaran (SD lengkap)',
  'kepala-madrasah': 'Kepala madrasah (MI lengkap)',
  'guru-mi': 'Guru kelas (MI lengkap)',
  'operator-sekolah-baru': 'Operator (sekolah setengah terisi)',
  'guru-uji-coba-habis': 'Guru dengan masa uji coba habis',
  'kepala-sekolah-kosong': 'Kepala sekolah (sekolah baru, masih kosong)',
  'guru-dua-sekolah': 'Guru di dua sekolah (ganti sekolah)',
  'pengawas': 'Pengawas sekolah',
}

export async function seedPeople(ctx: SeedContext) {
  const d = dice(ctx, 'people')
  const current = ctx.schoolYears.find((year) => year.current)!
  let serial = 1
  const BATCH = 10
  for (let start = 0; start < ctx.schools.length; start += BATCH) {
    const batch = ctx.schools.slice(start, start + BATCH)
    const plans: { school: SeededSchool; users: PlannedUser[]; classes: PlannedClass[] }[] = []
    for (const school of batch) {
      const index = ctx.schools.indexOf(school)
      plans.push(await planSchool(ctx, d, school, index, current.name))
    }

    await ctx.owner.transaction(async (trx) => {
      // Users.
      const userRows: Record<string, unknown>[] = []
      for (const plan of plans) {
        for (const user of plan.users) {
          if (!user.demoKey) user.email = syntheticEmail(handleOf(user.email), serial++)
          userRows.push({
            name: user.name,
            email: user.email,
            password: ctx.passwordHash,
            nip: user.nip,
            email_verified_at: user.verified ? user.startedOn.toJSDate() : null,
            trial_started_at: user.trialStartedAt?.toJSDate() ?? null,
            trial_days: user.trialDays,
            created_at: user.startedOn.toJSDate(),
            updated_at: user.startedOn.toJSDate(),
          })
        }
      }
      const userIds = await insertRows(trx, 'users', userRows)

      // Memberships.
      let cursor = 0
      const membershipRows: Record<string, unknown>[] = []
      const owners: { school: SeededSchool; user: PlannedUser; userId: number }[] = []
      for (const plan of plans) {
        for (const user of plan.users) {
          const userId = userIds[cursor++]
          owners.push({ school: plan.school, user, userId })
          const endedOn = user.ended ? ctx.now.minus({ days: d.int(5, 60) }) : null
          membershipRows.push({
            public_id: randomUUID(),
            school_id: plan.school.id,
            user_id: userId,
            role: user.role,
            status: user.ended ? 'ended' : 'active',
            started_on: user.startedOn.toISODate(),
            ended_on: endedOn && endedOn > user.startedOn ? endedOn.toISODate() : null,
            created_at: user.startedOn.toJSDate(),
            updated_at: (endedOn ?? user.startedOn).toJSDate(),
          })
        }
      }
      for (const row of membershipRows) {
        // An ended membership needs an end date on or after its start.
        if (row.status === 'ended' && row.ended_on === null) row.ended_on = row.started_on
      }
      const membershipIds = await insertRows(trx, 'school_memberships', membershipRows)
      owners.forEach((owner, index) => {
        owner.school.members.push({
          userId: owner.userId,
          membershipId: membershipIds[index],
          role: owner.user.role,
          name: owner.user.name,
          email: owner.user.email,
        })
        if (owner.user.demoKey) {
          ctx.demo.push({
            area: 'app',
            role: DEMO_LABELS[owner.user.demoKey] ?? owner.user.demoKey,
            scope: owner.school.name,
            login: owner.user.email,
          })
        }
      })
      addCount(ctx, 'school accounts', userIds.length)
      addCount(ctx, 'school memberships', membershipIds.length)

      // School years, classes, assignments.
      for (const plan of plans) {
        await writeYears(
          ctx,
          d,
          trx,
          plan,
          owners.filter((o) => o.school === plan.school)
        )
      }
    })
  }
  await seedCrossSchoolAccounts(ctx, d)
  ctx.log(`people and school years ready for ${ctx.schools.length} schools`)
}

const handleOf = (email: string) => email.split('@')[0]

async function planSchool(
  ctx: SeedContext,
  d: Dice,
  school: SeededSchool,
  index: number,
  currentYear: string
) {
  const title = school.level
  const users: PlannedUser[] = []
  const joined = (maxDaysAgo: number) =>
    ctx.now.minus({ days: d.int(Math.min(3, maxDaysAgo), maxDaysAgo) }).startOf('day')
  const ageDays = school.state === 'full' ? 400 : school.state === 'partial' ? 180 : 20
  const add = (role: SchoolRole, duty: PlannedUser['duty'], subjectKey?: string) => {
    const person = personName(d, { title: role === 'operator' ? null : title })
    const startedOn = joined(ageDays)
    const user: PlannedUser = {
      role,
      name: person.name,
      email: `${person.handle}@x`,
      nip: role !== 'operator' && d.chance(0.4) ? fakeNip(d) : null,
      verified: d.chance(0.97),
      trialStartedAt: startedOn,
      trialDays: d.chance(0.03) ? 60 : null,
      startedOn,
      ended: role === 'teacher' && duty === 'spare' && d.chance(0.25),
      duty,
      subjectKey,
    }
    users.push(user)
    return user
  }

  // Classes of the current year.
  const classes: PlannedClass[] = []
  if (school.state !== 'empty') {
    for (let grade = 1; grade <= 6; grade++) {
      const count =
        school.state === 'full'
          ? d.int(ctx.scale.classesPerGrade[0], ctx.scale.classesPerGrade[1])
          : school.state === 'partial' && grade === 6 && d.chance(0.3)
            ? 0
            : 1
      for (let n = 0; n < count; n++) {
        classes.push({
          grade,
          name: count > 1 ? `${grade}${String.fromCharCode(65 + n)}` : `Kelas ${grade}`,
          artBranch: school.state === 'full' ? d.pick(['music', 'visual_art', null]) : null,
          homeroomIndex: null,
        })
      }
    }
  }

  add('principal', null)
  if (school.state !== 'empty' || d.chance(0.5)) add('operator', null)
  for (const schoolClass of classes) {
    // Partial schools have not named every homeroom teacher yet.
    if (school.state === 'partial' && d.chance(0.25)) continue
    add('teacher', 'homeroom')
    schoolClass.homeroomIndex = users.length - 1
  }

  // Subject teachers for the subjects the classes take.
  if (classes.length > 0) {
    const keys = new Set<string>()
    for (const grade of new Set(classes.map((c) => c.grade))) {
      for (const subject of await subjectsFor(school, currentYear, grade)) {
        const key = subjectKeyOf(subject)
        if (key) keys.add(key)
      }
    }
    for (const key of [...keys].sort()) {
      const religion = key.startsWith('religion:') ? key.slice('religion:'.length) : null
      const chance =
        school.state === 'full'
          ? religion
            ? (RELIGION_TEACHER_CHANCE[religion] ?? 0.05)
            : 0.95
          : religion === 'islam' || key.includes('PJOK')
            ? 1
            : 0.3
      if (!d.chance(chance)) continue
      const teachers = Math.max(1, Math.ceil(classes.length / 12))
      for (let n = 0; n < teachers; n++) add('teacher', 'subject', key)
    }
  }
  const spare =
    school.state === 'full' ? d.int(0, 2) : d.int(0, 1) + (school.state === 'empty' ? 1 : 0)
  for (let n = 0; n < spare; n++) add('teacher', 'spare')

  // Documented demo logins take the place of generated people.
  for (const demo of DEMO_AT[index] ?? []) {
    const user = users.find(
      (candidate) =>
        candidate.role === demo.role &&
        !candidate.demoKey &&
        (demo.duty === undefined || candidate.duty === demo.duty)
    )
    if (!user) continue
    user.demoKey = demo.key
    user.email = demoEmail(demo.key)
    user.verified = true
    user.ended = false
    user.trialDays = null
    user.trialStartedAt =
      demo.key === 'guru-uji-coba-habis' ? ctx.now.minus({ days: 120 }) : ctx.now.minus({ days: 3 })
  }
  return { school, users, classes }
}

async function writeYears(
  ctx: SeedContext,
  d: Dice,
  trx: SeedContext['owner'],
  plan: { school: SeededSchool; users: PlannedUser[]; classes: PlannedClass[] },
  owners: { user: PlannedUser; userId: number }[]
) {
  const { school } = plan
  if (school.state === 'empty') return
  const idOf = (user: PlannedUser) => owners.find((owner) => owner.user === user)!.userId
  const years = school.state === 'full' ? ctx.schoolYears : ctx.schoolYears.filter((y) => y.current)
  const now = ctx.now.toJSDate()
  const yearIds = await insertRows(
    trx,
    'academic_years',
    years.map((year) => ({
      public_id: randomUUID(),
      school_id: school.id,
      name: year.name,
      starts_on: `${year.startYear}-07-13`,
      even_semester_starts_on: `${year.startYear + 1}-01-04`,
      ends_on: `${year.startYear + 1}-06-19`,
      closed_at: year.current ? null : `${year.startYear + 1}-07-01T03:00:00Z`,
      created_at: now,
      updated_at: now,
    }))
  )
  years.forEach((year, index) => school.yearIds.set(year.name, yearIds[index]))

  const homerooms = plan.users.filter((user) => user.duty === 'homeroom').map(idOf)
  let classCount = 0
  let assignmentCount = 0
  for (const [yearIndex, year] of years.entries()) {
    const classRows = plan.classes.map((schoolClass) => {
      let homeroom: number | null = null
      if (year.current) {
        homeroom =
          schoolClass.homeroomIndex === null ? null : idOf(plan.users[schoolClass.homeroomIndex])
      } else if (homerooms.length > 0) {
        homeroom = d.pick(homerooms)
      }
      return {
        public_id: randomUUID(),
        school_id: school.id,
        academic_year_id: yearIds[yearIndex],
        grade: schoolClass.grade,
        name: schoolClass.name,
        art_branch: schoolClass.artBranch,
        homeroom_teacher_id: homeroom,
        created_at: now,
        updated_at: now,
      }
    })
    const classIds = await insertRows(trx, 'classes', classRows)
    classCount += classIds.length

    // Teaching assignments: homeroom for class-teacher subjects, the school's subject teachers otherwise.
    const assignmentRows: Record<string, unknown>[] = []
    for (const [classIndex, schoolClass] of plan.classes.entries()) {
      const homeroomId = classRows[classIndex].homeroom_teacher_id
      const subjects = await subjectsFor(school, year.name, schoolClass.grade)
      for (const subject of subjects) {
        const key = subjectKeyOf(subject)
        let teacherId: number | null = null
        if (key === null) {
          teacherId = homeroomId
        } else {
          const teachers = plan.users.filter((user) => user.subjectKey === key)
          if (teachers.length > 0) teacherId = idOf(teachers[classIndex % teachers.length])
        }
        if (teacherId === null) continue
        assignmentRows.push({
          school_id: school.id,
          class_id: classIds[classIndex],
          subject_id: subject.subjectId,
          teacher_id: teacherId,
          created_at: now,
          updated_at: now,
        })
      }
      if (year.current) {
        school.currentClasses.push({
          id: classIds[classIndex],
          grade: schoolClass.grade,
          name: schoolClass.name,
          homeroomId: homeroomId,
        })
      }
    }
    assignmentCount += await insertCount(trx, 'teaching_assignments', assignmentRows)
  }
  school.spareTeacherIds = plan.users.filter((user) => user.duty === 'spare').map(idOf)
  addCount(ctx, 'academic years', yearIds.length)
  addCount(ctx, 'classes', classCount)
  addCount(ctx, 'teaching assignments', assignmentCount)
}

/**
 * A teacher at two schools (the role switch), pengawas with approved
 * and pending school assignments, open and expired invitations,
 * unconfirmed emails.
 */
async function seedCrossSchoolAccounts(ctx: SeedContext, d: Dice) {
  const now = ctx.now.toJSDate()
  const [sd, mi] = ctx.schools
  await ctx.owner.transaction(async (trx) => {
    // A teacher at both demo schools.
    const person = personName(d, { title: 'sd' })
    const [twoSchools] = await insertRows(trx, 'users', [
      {
        name: person.name,
        email: demoEmail('guru-dua-sekolah'),
        password: ctx.passwordHash,
        nip: null,
        email_verified_at: now,
        trial_started_at: ctx.now.minus({ days: 10 }).toJSDate(),
        trial_days: null,
        created_at: now,
        updated_at: now,
      },
    ])
    const started = ctx.now.minus({ days: 90 }).toISODate()
    for (const school of [sd, mi].filter(Boolean)) {
      const [membershipId] = await insertRows(trx, 'school_memberships', [
        {
          public_id: randomUUID(),
          school_id: school.id,
          user_id: twoSchools,
          role: 'teacher',
          status: 'active',
          started_on: started,
          created_at: now,
          updated_at: now,
        },
      ])
      school.members.push({
        userId: twoSchools,
        membershipId,
        role: 'teacher',
        name: person.name,
        email: demoEmail('guru-dua-sekolah'),
      })
    }
    ctx.demo.push({
      area: 'app',
      role: DEMO_LABELS['guru-dua-sekolah'],
      scope: [sd, mi]
        .filter(Boolean)
        .map((s) => s.name)
        .join(' + '),
      login: demoEmail('guru-dua-sekolah'),
    })
    addCount(ctx, 'school accounts', 1)
    addCount(ctx, 'school memberships', 2)

    // Pengawas: one per regency with schools; the demo one in Kudus.
    const regencies = [...new Set(ctx.schools.map((s) => s.regencyId))]
    const decider = null
    let assignments = 0
    let pending = 0
    for (const [index, regencyId] of regencies.entries()) {
      const supervisor = personName(d, { title: 'sd' })
      const email =
        index === 0 ? demoEmail('pengawas') : syntheticEmail(supervisor.handle, 900000 + index)
      const [userId] = await insertRows(trx, 'users', [
        {
          name: supervisor.name,
          email,
          password: ctx.passwordHash,
          nip: fakeNip(d),
          email_verified_at: now,
          trial_started_at: null,
          trial_days: null,
          created_at: now,
          updated_at: now,
        },
      ])
      const schools = ctx.schools.filter((s) => s.regencyId === regencyId)
      const rows = schools.map((school, n) => {
        const requested = n === schools.length - 1 && schools.length > 1
        const rejected = !requested && d.chance(0.05)
        return {
          school_id: school.id,
          user_id: userId,
          status: requested ? 'requested' : rejected ? 'rejected' : 'approved',
          started_on:
            requested || rejected ? null : ctx.now.minus({ days: d.int(20, 200) }).toISODate(),
          ended_on: null,
          decided_by_staff_id: decider,
          decided_at: requested ? null : now,
          created_at: now,
          updated_at: now,
        }
      })
      pending += rows.filter((row) => row.status === 'requested').length
      assignments += await insertCount(trx, 'supervisor_assignments', rows)
      if (index === 0) {
        ctx.demo.push({
          area: 'app',
          role: DEMO_LABELS['pengawas'],
          scope: `${schools.length} sekolah di wilayah yang sama (satu masih menunggu persetujuan)`,
          login: email,
        })
      }
    }
    addCount(ctx, 'pengawas accounts', regencies.length)
    addCount(ctx, 'school accounts', regencies.length)
    addCount(ctx, 'supervisor assignments', assignments)
    addCount(ctx, 'supervisor assignments (pending)', pending)

    // Invitations: open ones at partial and empty schools, some expired, some accepted.
    const invitationRows: Record<string, unknown>[] = []
    let inviteSerial = 1
    for (const school of ctx.schools) {
      const inviter = school.members.find((m) => m.role === 'operator' || m.role === 'principal')
      if (!inviter) continue
      const count = school.state === 'full' ? d.int(0, 1) : d.int(1, 3)
      for (let n = 0; n < count; n++) {
        const invitee = personName(d)
        const expired = d.chance(0.25)
        const sent = ctx.now.minus({ days: expired ? d.int(10, 40) : d.int(0, 6) })
        invitationRows.push({
          public_id: randomUUID(),
          school_id: school.id,
          email: syntheticEmail(invitee.handle, 800000 + inviteSerial++),
          role: d.chance(0.9) ? 'teacher' : 'operator',
          token_hash: tokenHash(),
          expires_at: sent.plus({ days: 7 }).toJSDate(),
          sent_at: sent.toJSDate(),
          send_count: d.int(1, 3),
          invited_by: inviter.userId,
          created_at: sent.toJSDate(),
          updated_at: sent.toJSDate(),
        })
      }
    }
    addCount(
      ctx,
      'invitations (open or expired)',
      await insertCount(trx, 'invitations', invitationRows)
    )

    // Unconfirmed emails: a confirmation link waiting for each unverified account.
    const unverified = (await trx
      .from('users')
      .whereNull('email_verified_at')
      .select('id', 'email')) as { id: number; email: string }[]
    const confirmationRows = unverified.map((user) => ({
      user_id: user.id,
      email: user.email,
      token_hash: tokenHash(),
      expires_at: ctx.now.plus({ days: 2 }).toJSDate(),
      created_at: now,
    }))
    addCount(
      ctx,
      'email confirmations waiting',
      await insertCount(trx, 'email_confirmation_tokens', confirmationRows)
    )
  })
}

/** SHA-256 of a random token nobody ever sees: the link cannot be opened. */
export function tokenHash() {
  return createHash('sha256').update(randomBytes(32)).digest('hex')
}
