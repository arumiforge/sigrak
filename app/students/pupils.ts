import { Exception } from '@adonisjs/core/exceptions'
import type { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'
import { formatPhone, maskPhone, whatsAppUrl } from '#accounts/phone'
import Enrollment, { type EndReason } from '#models/enrollment'
import Student, { type Gender, type Religion } from '#models/student'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { escapeLike } from '../palette/search_term.js'
import SchoolClass from '../school_year/models/school_class.js'
import { today } from '../school_year/academic_years.js'
import { rollDate, runningYear } from './roll.js'
import type { PupilScope } from './scope.js'

/**
 * Reading pupils for the pupil pages and the export (RS-91 part b2,
 * D-694). Every read takes the reader's scope, selects only the columns
 * its presenter names, and runs in the school's tenant transaction; no
 * model is serialised. The list never reads religion, birth date,
 * address or the parent's name.
 */

export const PER_PAGE = 50
/** Longer searches are cut: no name or number is longer. */
export const MAX_SEARCH = 150

export type Placement = 'all' | 'placed' | 'unplaced'

export interface PupilFilters {
  search: string
  /** The public id of a class, or null. */
  class: string | null
  placement: Placement
}

export interface ClassOption {
  publicId: string
  name: string
}

export interface StudentListItem {
  publicId: string
  name: string
  nisn: string | null
  nis: string | null
  gender: Gender
  /** The class on the roll today (or on the first day of a year that has not started). */
  className: string | null
  /** Masked (D-608). */
  parentWhatsapp: string | null
}

export interface StudentDetail {
  publicId: string
  name: string
  nisn: string | null
  nis: string | null
  gender: Gender
  /** `YYYY-MM-DD`. */
  birthDate: string | null
  religion: Religion | null
  parentName: string | null
  parentWhatsapp: { display: string; url: string } | null
  address: string | null
  className: string | null
}

export interface EnrollmentItem {
  publicId: string
  className: string
  academicYear: string
  /** `YYYY-MM-DD`, both days included. */
  startedOn: string
  endedOn: string
  endReason: EndReason | null
}

type StudentQuery = ModelQueryBuilderContract<typeof Student, Student>

/** Pupils with (or without) an uncancelled enrolment covering `date`, in `classIds` when given. */
function whereOnRoll(query: StudentQuery, date: string, classIds?: number[], on = true) {
  query[on ? 'whereExists' : 'whereNotExists']((roll) => {
    roll
      .from('enrollments')
      .whereColumn('enrollments.student_id', 'students.id')
      .whereColumn('enrollments.school_id', 'students.school_id')
      .whereNull('enrollments.cancelled_at')
      .where('enrollments.started_on', '<=', date)
      .where('enrollments.ended_on', '>=', date)
    if (classIds) roll.whereIn('enrollments.class_id', classIds)
  })
}

/** The pupils in the reader's scope; a Wali kelas's roll is always today's. */
function inScope(scope: PupilScope): StudentQuery {
  const query = Student.query()
  if (scope.kind === 'none') query.whereRaw('false')
  else if (scope.kind === 'homeroom') whereOnRoll(query, today().toISODate()!, scope.classIds)
  return query
}

/** The current year's classes in the reader's scope. */
async function classesInScope(scope: PupilScope, yearId: number | undefined) {
  if (scope.kind === 'none' || yearId === undefined) return []
  const query = SchoolClass.query()
    .select('id', 'public_id', 'name')
    .where('academic_year_id', yearId)
    .orderBy('grade', 'asc')
    .orderBy('name', 'asc')
  if (scope.kind === 'homeroom') query.whereIn('id', scope.classIds)
  return query
}

/** The class on `date` of each of these pupils, by pupil id. */
async function classNamesOn(date: string, studentIds: number[], scope: PupilScope) {
  if (studentIds.length === 0) return new Map<number, string>()
  const query = Enrollment.query()
    .select('enrollments.student_id', 'classes.name as class_name')
    .join('classes', 'classes.id', 'enrollments.class_id')
    .whereIn('enrollments.student_id', studentIds)
    .whereNull('enrollments.cancelled_at')
    .where('enrollments.started_on', '<=', date)
    .where('enrollments.ended_on', '>=', date)
  if (scope.kind === 'homeroom') query.whereIn('enrollments.class_id', scope.classIds)
  const rows = await query
  return new Map(rows.map((row) => [row.studentId, row.$extras.class_name as string]))
}

/** What a list request reads first: the year, the day of the roll, the classes, the filtered pupils. */
async function listContext(scope: PupilScope, filters: PupilFilters) {
  const year = await runningYear()
  const date = rollDate(year)
  const classes = await classesInScope(scope, year?.id)
  const filtered = () => {
    const query = inScope(scope)
    if (filters.search) {
      const pattern = `%${escapeLike(filters.search)}%`
      query.where((any) => {
        any
          .whereILike('students.name', pattern)
          .orWhereILike('students.nisn', pattern)
          .orWhereILike('students.nis', pattern)
      })
    }
    if (filters.class) {
      // A class outside the scope (or of another school or year) matches no pupil.
      const chosen = classes.find((row) => row.publicId === filters.class)
      whereOnRoll(query, date, chosen ? [chosen.id] : [])
    }
    if (filters.placement !== 'all') {
      whereOnRoll(query, date, undefined, filters.placement === 'placed')
    }
    return query
  }
  return { year, date, classes, filtered }
}

function listItem(student: Student, className: string | null): StudentListItem {
  return {
    publicId: student.publicId,
    name: student.name,
    nisn: student.nisn,
    nis: student.nis,
    gender: student.gender,
    className,
    parentWhatsapp: maskPhone(student.parentWhatsapp),
  }
}

/** One page of the list; `page` past the end gives the last page. */
export function pupilList(scope: PupilScope, filters: PupilFilters, page: number) {
  return tenantTransaction(async () => {
    const { year, date, classes, filtered } = await listContext(scope, filters)
    const counted = await filtered().count('* as total').first()
    const total = Number(counted?.$extras.total ?? 0)
    const lastPage = Math.max(1, Math.ceil(total / PER_PAGE))
    const current = Math.min(page, lastPage)
    const students = await filtered()
      .select(
        'students.id',
        'students.public_id',
        'students.name',
        'students.nisn',
        'students.nis',
        'students.gender',
        'students.parent_whatsapp'
      )
      .orderByRaw('lower(students.name)')
      .orderBy('students.id', 'asc')
      .limit(PER_PAGE)
      .offset((current - 1) * PER_PAGE)
    const names = await classNamesOn(
      date,
      students.map((student) => student.id),
      scope
    )
    return {
      currentYear: year?.name ?? null,
      classes: classes.map(({ publicId, name }): ClassOption => ({ publicId, name })),
      students: {
        data: students.map((student) => listItem(student, names.get(student.id) ?? null)),
        meta: { total, page: current, perPage: PER_PAGE, lastPage },
      },
    }
  })
}

/** A pupil as the export writes one: the import's fields (D-150, D-694). */
export interface ExportPupil {
  name: string
  nisn: string | null
  nis: string | null
  gender: Gender
  birthDate: string | null
  religion: Religion | null
  parentName: string | null
  parentWhatsapp: string | null
  address: string | null
  className: string | null
}

/** Every pupil the filters match, with the import's fields. The caller checks for the operator. */
export function pupilsForExport(filters: PupilFilters): Promise<ExportPupil[]> {
  const scope: PupilScope = { kind: 'school' }
  return tenantTransaction(async () => {
    const { date, filtered } = await listContext(scope, filters)
    const students = await filtered()
      .select(
        'students.id',
        'students.name',
        'students.nisn',
        'students.nis',
        'students.gender',
        'students.birth_date',
        'students.religion',
        'students.parent_name',
        'students.parent_whatsapp',
        'students.address'
      )
      .orderByRaw('lower(students.name)')
      .orderBy('students.id', 'asc')
    const names = await classNamesOn(
      date,
      students.map((student) => student.id),
      scope
    )
    return students.map((student) => ({
      name: student.name,
      nisn: student.nisn,
      nis: student.nis,
      gender: student.gender,
      birthDate: student.birthDate?.toISODate() ?? null,
      religion: student.religion,
      parentName: student.parentName,
      parentWhatsapp: student.parentWhatsapp,
      address: student.address,
      className: names.get(student.id) ?? null,
    }))
  })
}

function detail(student: Student, className: string | null): StudentDetail {
  const { parentWhatsapp } = student
  return {
    publicId: student.publicId,
    name: student.name,
    nisn: student.nisn,
    nis: student.nis,
    gender: student.gender,
    birthDate: student.birthDate?.toISODate() ?? null,
    religion: student.religion,
    parentName: student.parentName,
    parentWhatsapp: parentWhatsapp
      ? { display: formatPhone(parentWhatsapp)!, url: whatsAppUrl(parentWhatsapp)! }
      : null,
    address: student.address,
    className,
  }
}

/**
 * The enrolments the reader may see, newest first, without cancelled
 * ones: a Wali kelas only those in their own classes (D-614). The end
 * note is not read (D-694).
 */
async function enrollmentItems(studentId: number, scope: PupilScope): Promise<EnrollmentItem[]> {
  const query = Enrollment.query()
    .select(
      'enrollments.public_id',
      'enrollments.started_on',
      'enrollments.ended_on',
      'enrollments.end_reason',
      'classes.name as class_name',
      'academic_years.name as year_name'
    )
    .join('classes', 'classes.id', 'enrollments.class_id')
    .join('academic_years', 'academic_years.id', 'classes.academic_year_id')
    .where('enrollments.student_id', studentId)
    .whereNull('enrollments.cancelled_at')
    .orderBy('enrollments.started_on', 'desc')
  if (scope.kind === 'homeroom') query.whereIn('enrollments.class_id', scope.classIds)
  const rows = await query
  return rows.map((row) => ({
    publicId: row.publicId,
    className: row.$extras.class_name as string,
    academicYear: row.$extras.year_name as string,
    startedOn: row.startedOn.toISODate()!,
    endedOn: row.endedOn.toISODate()!,
    endReason: row.endReason,
  }))
}

/** One pupil in the reader's scope; 404 for any other, as for one who does not exist. */
export function pupilDetail(scope: PupilScope, publicId: string) {
  return tenantTransaction(async () => {
    const student = await inScope(scope)
      .select(
        'students.id',
        'students.public_id',
        'students.name',
        'students.nisn',
        'students.nis',
        'students.gender',
        'students.birth_date',
        'students.religion',
        'students.parent_name',
        'students.parent_whatsapp',
        'students.address'
      )
      .where('students.public_id', publicId)
      .first()
    if (!student) throw new Exception('Not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
    const names = await classNamesOn(rollDate(await runningYear()), [student.id], scope)
    return {
      student: detail(student, names.get(student.id) ?? null),
      enrollments: await enrollmentItems(student.id, scope),
    }
  })
}
