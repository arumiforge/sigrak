import { randomUUID } from 'node:crypto'
import type { DateTime } from 'luxon'
import { normalizeWhatsApp } from '#accounts/phone'
import { settings } from '#configuration/settings'
import Enrollment from '#models/enrollment'
import Student, { type Gender, type Religion } from '#models/student'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { readImportSheet, type ImportSheet } from '../imports/sheet.js'
import { importTemplate, type TemplateColumn } from '../imports/template.js'
import {
  type Cell,
  type Parsed,
  NumberText,
  dateOf,
  enumOf,
  isBlank,
  labelMap,
  squeeze,
  textOf,
} from '../imports/values.js'
import { currentYear, today, yearsOfSchool } from '../school_year/academic_years.js'
import type AcademicYear from '../school_year/models/academic_year.js'
import SchoolClass from '../school_year/models/school_class.js'
import { logStudentData } from './data_log.js'
import { enrol, LEAVING_REASONS, lockStudent } from './enrollments.js'
import { studentDbError } from './errors.js'
import { nisKey, parseNis, parseNisn } from './numbers.js'
import { whereEntersLater, whereLeavingStands } from './pupil_state.js'

/**
 * The pupil import (RS-91 part b, D-686, D-687): an `.xlsx` in the
 * template's layout adds pupils and updates the ones it recognises.
 *
 * - **Same pupil (D-686):** NISN, else NIS (ignoring letter case), else
 *   name (ignoring letter case and extra spaces) with birth date. A key
 *   stronger than the one that matched may be filled in but not changed:
 *   a row matched by NIS, or by name and birth date, whose NISN or NIS
 *   differs from the pupil's stored one is refused (`nisn_differs`,
 *   `nis_differs`), as is a row whose NISN and NIS point at
 *   two pupils, a name and birth date shared by several pupils, a NISN or
 *   NIS used twice in the file, and two rows for one pupil.
 * - **Empty cells** keep the stored value; a filled cell that differs
 *   updates it.
 * - **Kelas** places the pupil in that class of the current school year
 *   (D-241) only when the pupil has no class in that year: from today,
 *   or from the year's first day when it has not started. A different
 *   class is a warning and changes nothing, as is a pupil who left the
 *   school (`left_school`: the latest enrolment ended with a leaving
 *   reason, graduation only in an earlier school year, or a leaving draft
 *   cancelled the planned start) or comes back on a later day; without
 *   a running year the cell is a warning and the rest of the row is saved.
 * - **Preview and *Simpan* (D-687):** both read the uploaded bytes in
 *   the request; the preview saves nothing; *Simpan* reads the file
 *   again, takes the school's import lock, and saves the rows that pass
 *   in one tenant transaction, every log row sharing one `group_id`. A
 *   pupil who left while it ran is reported as `left_school` too.
 *
 * The report names the row, the column heading and the reason, never a
 * cell value of the file (religion, address and parent numbers stay out
 * of it). Every query runs in the school's tenant transaction.
 */

export type Translate = (key: string, params?: Record<string, string | number>) => string

export const IMPORT_FIELDS = [
  'name',
  'nisn',
  'nis',
  'gender',
  'birthDate',
  'religion',
  'parentName',
  'parentWhatsapp',
  'address',
  'className',
] as const
export type ImportField = (typeof IMPORT_FIELDS)[number]

/** Template layout per field: lang key of the heading, older headings, width, format. */
const LAYOUT: Record<
  ImportField,
  { lang: string; aliases: string[]; required?: boolean; width: number; format?: 'text' | 'date' }
> = {
  name: {
    lang: 'name',
    aliases: ['Nama Lengkap', 'Nama Murid', 'Nama Siswa', 'Nama Peserta Didik'],
    required: true,
    width: 32,
  },
  nisn: { lang: 'nisn', aliases: [], width: 14, format: 'text' },
  nis: {
    lang: 'nis',
    aliases: ['NIPD', 'Nomor Induk', 'No. Induk', 'No Induk'],
    width: 12,
    format: 'text',
  },
  gender: { lang: 'gender', aliases: ['JK', 'L/P'], required: true, width: 16 },
  birthDate: {
    lang: 'birth_date',
    aliases: ['Tgl Lahir', 'Tgl. Lahir'],
    width: 16,
    format: 'date',
  },
  religion: { lang: 'religion', aliases: [], width: 14 },
  parentName: {
    lang: 'parent_name',
    aliases: ['Nama Orang Tua', 'Nama Wali', 'Nama Ortu'],
    width: 28,
  },
  parentWhatsapp: {
    lang: 'parent_whatsapp',
    aliases: [
      'Nomor WA Orang Tua',
      'No. WA Orang Tua',
      'No WA Orang Tua',
      'WhatsApp Orang Tua',
      'Nomor HP Orang Tua',
      'No. HP Orang Tua',
      'No HP Orang Tua',
    ],
    width: 24,
    format: 'text',
  },
  address: { lang: 'address', aliases: ['Alamat Rumah'], width: 40 },
  className: { lang: 'class_name', aliases: ['Rombel', 'Rombongan Belajar'], width: 12 },
}

/** Older or common labels accepted besides the template's (D-150). */
const GENDER_ALIASES: [string, Gender][] = [
  ['L', 'l'],
  ['P', 'p'],
]
const RELIGION_ALIASES: [string, Religion][] = [
  ['Protestan', 'kristen'],
  ['Kristen Protestan', 'kristen'],
  ['Katholik', 'katolik'],
  ['Kristen Katolik', 'katolik'],
  ['Budha', 'buddha'],
  ['Konghucu', 'khonghucu'],
  ['Kong Hu Cu', 'khonghucu'],
]
const GENDERS: Gender[] = ['l', 'p']
const RELIGIONS: Religion[] = ['islam', 'kristen', 'katolik', 'hindu', 'buddha', 'khonghucu']

/** Web baseline §5: letters, spaces, apostrophes, dots, hyphens; at least two characters. */
const PUPIL_NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u
/** A parent's name may also carry a degree after a comma ("Ahmad, S.Pd."). */
const PARENT_NAME = /^[\p{L}\p{M}][\p{L}\p{M} .,'’-]*$/u
const FIRST_BIRTH_YEAR = 1900

export const IMPORT_LANG = 'students.import'

/** The columns with their Indonesian headings. */
export function importColumns(t: Translate): TemplateColumn<ImportField>[] {
  return IMPORT_FIELDS.map((key) => ({
    key,
    heading: t(`${IMPORT_LANG}.columns.${LAYOUT[key].lang}`),
    aliases: LAYOUT[key].aliases,
    required: LAYOUT[key].required ?? false,
    width: LAYOUT[key].width,
    format: LAYOUT[key].format,
  }))
}

// ---------------------------------------------------------------------------
// Report

export interface ImportIssue {
  /** The row number as the spreadsheet shows it. */
  row: number
  /** The column heading, or null for the whole row. */
  column: string | null
  kind: 'error' | 'warning'
  reason: string
  message: string
}

export interface ImportCounts {
  /** Rows that add a pupil. */
  add: number
  /** Rows that change a pupil's data or place the pupil in a class. */
  update: number
  /** Rows of known pupils with nothing to change. */
  unchanged: number
  /** Rows refused with at least one error. */
  wrong: number
  /** Rows (added or updated) that place a pupil in a class. */
  placed: number
}

export interface ImportReport {
  /** False for the preview, true once *Simpan* saved the rows that pass. */
  saved: boolean
  counts: ImportCounts
  /** Errors and warnings, by row; at most `MAX_ISSUES`. */
  issues: ImportIssue[]
  /** Issues left out over `MAX_ISSUES`. */
  issuesHidden: number
}

const MAX_ISSUES = 500

// ---------------------------------------------------------------------------
// Rows

interface RowValues {
  name?: string
  nisn?: string
  nis?: string
  gender?: Gender
  birthDate?: DateTime
  religion?: Religion
  parentName?: string
  parentWhatsapp?: string
  address?: string
  className?: string
}

type StoredField = Exclude<ImportField, 'className'>
const STORED_FIELDS: StoredField[] = [
  'name',
  'nisn',
  'nis',
  'gender',
  'birthDate',
  'religion',
  'parentName',
  'parentWhatsapp',
  'address',
]

interface RowIssueDraft {
  field: ImportField | null
  kind: 'error' | 'warning'
  reason: string
  params?: Record<string, string | number>
}

interface RowPlan {
  row: number
  values: RowValues
  issues: RowIssueDraft[]
  student: Student | null
  changes: Partial<Record<StoredField, { from: unknown; to: unknown }>>
  placeClass: SchoolClass | null
}

const failed = (plan: RowPlan) => plan.issues.some((issue) => issue.kind === 'error')

function addError(
  plan: RowPlan,
  field: ImportField | null,
  reason: string,
  params?: RowIssueDraft['params']
) {
  plan.issues.push({ field, kind: 'error', reason, params })
}

function addWarning(
  plan: RowPlan,
  field: ImportField | null,
  reason: string,
  params?: RowIssueDraft['params']
) {
  plan.issues.push({ field, kind: 'warning', reason, params })
}

const nameKey = (name: string) => squeeze(name).toLocaleLowerCase('id')
const isoOf = (date: DateTime | null | undefined) => date?.toISODate() ?? null

interface Parsers {
  gender: ReadonlyMap<string, Gender>
  genderChoices: string[]
  religion: ReadonlyMap<string, Religion>
  religionChoices: string[]
}

function parsersOf(t: Translate): Parsers {
  const genderLabels = GENDERS.map(
    (value) => [t(`${IMPORT_LANG}.values.gender.${value}`), value] as const
  )
  const religionLabels = RELIGIONS.map(
    (value) => [t(`${IMPORT_LANG}.values.religion.${value}`), value] as const
  )
  return {
    gender: labelMap([...genderLabels, ...GENDER_ALIASES]),
    genderChoices: genderLabels.map(([label]) => label),
    religion: labelMap([...religionLabels, ...RELIGION_ALIASES]),
    religionChoices: religionLabels.map(([label]) => label),
  }
}

function nameOf(
  cell: Cell,
  pattern: RegExp,
  reason: 'name_format' | 'parent_name_format'
): Parsed<string> {
  const text = textOf(cell, { max: 150, squeezeSpaces: true })
  if (!text.ok) return text
  if (text.value.length < 2 || !pattern.test(text.value)) return { ok: false, reason }
  return text
}

function phoneOf(cell: Cell): Parsed<string> {
  // A number cell lost the leading 0 of `0812…`.
  const raw =
    cell instanceof NumberText && /^8\d+$/.test(cell.text) ? new NumberText(`0${cell.text}`) : cell
  const text = textOf(raw, { max: 30 })
  if (!text.ok) return text
  const stored = normalizeWhatsApp(text.value)
  return stored ? { ok: true, value: stored } : { ok: false, reason: 'phone_format' }
}

function birthDateOf(cell: Cell, now: DateTime): Parsed<DateTime> {
  const date = dateOf(cell)
  if (!date.ok) return date
  if (date.value.year < FIRST_BIRTH_YEAR || isoOf(date.value)! > isoOf(now)!) {
    return { ok: false, reason: 'birth_date_range' }
  }
  return date
}

/** The parser of each column; each answers a value or a reason. */
function parseCell(
  field: ImportField,
  cell: Cell,
  parsers: Parsers,
  now: DateTime
): Parsed<unknown> {
  switch (field) {
    case 'name':
      return nameOf(cell, PUPIL_NAME, 'name_format')
    case 'nisn':
      return parseNisn(cell)
    case 'nis':
      return parseNis(cell)
    case 'gender':
      return enumOf(cell, parsers.gender, parsers.genderChoices)
    case 'birthDate':
      return birthDateOf(cell, now)
    case 'religion':
      return enumOf(cell, parsers.religion, parsers.religionChoices)
    case 'parentName':
      return nameOf(cell, PARENT_NAME, 'parent_name_format')
    case 'parentWhatsapp':
      return phoneOf(cell)
    case 'address':
      return textOf(cell, { max: 500 })
    case 'className':
      return textOf(cell, { max: 20, squeezeSpaces: true })
  }
}

function parseRow(
  row: ImportSheet<ImportField>['rows'][number],
  parsers: Parsers,
  now: DateTime
): RowPlan {
  const plan: RowPlan = {
    row: row.row,
    values: {},
    issues: [],
    student: null,
    changes: {},
    placeClass: null,
  }
  for (const field of IMPORT_FIELDS) {
    const cell = row.cells[field]
    if (cell === undefined || isBlank(cell)) {
      if (LAYOUT[field].required) addError(plan, field, 'required')
      continue
    }
    const parsed = parseCell(field, cell, parsers, now)
    if (parsed.ok) (plan.values as Record<string, unknown>)[field] = parsed.value
    else addError(plan, field, parsed.reason, parsed.params)
  }
  return plan
}

/** Rows that share a key: each gets `reason` on `field`, naming the other rows. */
function flagShared(
  plans: RowPlan[],
  keyOf: (plan: RowPlan) => string | null,
  field: ImportField | null,
  reason: string
) {
  const groups = new Map<string, RowPlan[]>()
  for (const plan of plans) {
    const key = keyOf(plan)
    if (key === null) continue
    groups.set(key, [...(groups.get(key) ?? []), plan])
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue
    for (const plan of group) {
      const others = group.filter((other) => other !== plan).map((other) => other.row)
      addError(plan, field, reason, { rows: others.join(', ') })
    }
  }
}

// ---------------------------------------------------------------------------
// The school's pupils and classes

interface SchoolState {
  byNisn: Map<string, Student>
  byNis: Map<string, Student>
  byNameAndBirth: Map<string, Student[]>
  names: Set<string>
  year: AcademicYear | null
  /** First day (`YYYY-MM-DD`) of each school year, by id. */
  yearStarts: Map<number, string>
  /** Why the Kelas column cannot place anyone, or null. */
  yearProblem: 'no_current_year' | 'year_closed' | null
  classes: Map<string, SchoolClass>
  /** The class each pupil has in the current year (latest uncancelled enrolment). */
  classOf: Map<number, SchoolClass>
  /**
   * Pupils whose latest uncancelled enrolment ended with a leaving reason
   * (any year), or with graduation in an earlier school year, those who
   * left before their first day (D-697), and those without a class this
   * year who come back on a later day (D-695).
   */
  leftSchool: Set<number>
  startsOn: DateTime
}

/** Leaving reasons; graduation only counts in an earlier school year (D-687). */
const LEAVING = new Set<string>(LEAVING_REASONS)

const nameBirthKey = (name: string, birth: DateTime | null | undefined) =>
  birth ? `${nameKey(name)}|${isoOf(birth)}` : null

/** The pupils (or this one) who left the school, by the rule of `leftSchool`. */
async function pupilsWhoLeft(
  { year, yearStarts }: SchoolState,
  studentId?: number
): Promise<number[]> {
  // A pupil whose latest enrolment ended with a leaving reason left the
  // school (D-687). Graduation counts only when that enrolment belongs to
  // an earlier school year; an end recorded ahead of time in the current
  // year (promoted, retained, graduated) still counts as a class this
  // year. Re-entry goes through the D-304 flow, never through the import.
  const latest = Enrollment.query()
    .select('enrollments.student_id', 'enrollments.end_reason', 'classes.academic_year_id')
    .join('classes', 'classes.id', 'enrollments.class_id')
    .whereNull('enrollments.cancelled_at')
    .distinctOn('enrollments.student_id')
    .orderBy('enrollments.student_id', 'asc')
    .orderBy('enrollments.started_on', 'desc')
  // Leaving before the first day only cancels enrolments, so no reason
  // stands on one; the draft itself says that the pupil left (D-697).
  const leavers = Student.query().select('id')
  whereLeavingStands(leavers)
  if (studentId !== undefined) {
    latest.where('enrollments.student_id', studentId)
    leavers.where('id', studentId)
  }
  const currentStart = isoOf(year!.startsOn)!
  const rows = await latest
  const ended = rows.filter(({ endReason, $extras }) => {
    if (endReason !== 'graduated') return endReason !== null && LEAVING.has(endReason)
    const startsOn = yearStarts.get(Number($extras.academic_year_id))
    return startsOn !== undefined && startsOn < currentStart
  })
  const left = await leavers
  return [...ended.map((enrollment) => enrollment.studentId), ...left.map(({ id }) => id)]
}

/** The pupils (or this one) who come back after the day the import places from (D-695). */
async function pupilsEnteringLater({ startsOn }: SchoolState, studentId?: number) {
  const query = Student.query().select('id')
  whereEntersLater(query, isoOf(startsOn)!)
  if (studentId !== undefined) query.where('id', studentId)
  const rows = await query
  return rows.map(({ id }) => id)
}

async function schoolState(now: ReturnType<typeof today>): Promise<SchoolState> {
  const students = await Student.query().orderBy('id', 'asc')
  const state: SchoolState = {
    byNisn: new Map(),
    byNis: new Map(),
    byNameAndBirth: new Map(),
    names: new Set(),
    year: null,
    yearStarts: new Map(),
    yearProblem: null,
    classes: new Map(),
    classOf: new Map(),
    leftSchool: new Set(),
    startsOn: now,
  }
  for (const student of students) {
    if (student.nisn) state.byNisn.set(student.nisn, student)
    if (student.nis) state.byNis.set(nisKey(student.nis), student)
    state.names.add(nameKey(student.name))
    const key = nameBirthKey(student.name, student.birthDate)
    if (key) state.byNameAndBirth.set(key, [...(state.byNameAndBirth.get(key) ?? []), student])
  }

  const years = await yearsOfSchool()
  const year = currentYear(years, now)
  state.yearStarts = new Map(years.map((item) => [item.id, isoOf(item.startsOn)!]))

  if (!year || isoOf(year.endsOn)! < isoOf(now)!) {
    state.yearProblem = 'no_current_year'
    return state
  }
  state.year = year
  if (year.isClosed) {
    state.yearProblem = 'year_closed'
    return state
  }
  state.startsOn = isoOf(year.startsOn)! > isoOf(now)! ? year.startsOn : now
  state.leftSchool = new Set(await pupilsWhoLeft(state))
  const classes = await SchoolClass.query().where('academic_year_id', year.id)
  const byId = new Map(classes.map((schoolClass) => [schoolClass.id, schoolClass]))
  for (const schoolClass of classes) state.classes.set(nameKey(schoolClass.name), schoolClass)
  if (classes.length > 0) {
    const enrollments = await Enrollment.query()
      .whereIn('class_id', [...byId.keys()])
      .whereNull('cancelled_at')
      .orderBy('started_on', 'asc')
    for (const enrollment of enrollments) {
      state.classOf.set(enrollment.studentId, byId.get(enrollment.classId)!)
    }
  }
  for (const id of await pupilsEnteringLater(state)) {
    if (!state.classOf.has(id)) state.leftSchool.add(id)
  }
  return state
}

// ---------------------------------------------------------------------------
// Matching and changes

function match(plan: RowPlan, state: SchoolState) {
  const { values } = plan
  const byNisn = values.nisn ? state.byNisn.get(values.nisn) : undefined
  const byNis = values.nis ? state.byNis.get(nisKey(values.nis)) : undefined
  if (byNisn && byNis && byNisn.id !== byNis.id) {
    addError(plan, 'nis', 'keys_conflict')
    return
  }
  if (byNisn) {
    plan.student = byNisn
    return
  }
  if (byNis) {
    if (values.nisn && byNis.nisn && byNis.nisn !== values.nisn) {
      addError(plan, 'nisn', 'nisn_differs')
      return
    }
    plan.student = byNis
    return
  }
  const key = values.name ? nameBirthKey(values.name, values.birthDate) : null
  const found = key ? (state.byNameAndBirth.get(key) ?? []) : []
  if (found.length > 1) {
    addError(plan, 'name', 'several_matches', { count: found.length })
    return
  }
  const [student] = found
  if (!student) return
  if (values.nisn && student.nisn && student.nisn !== values.nisn) {
    addError(plan, 'nisn', 'nisn_differs')
    return
  }
  if (values.nis && student.nis && nisKey(student.nis) !== nisKey(values.nis)) {
    addError(plan, 'nis', 'nis_differs')
    return
  }
  plan.student = student
}

function storedValue(student: Student, field: StoredField): unknown {
  if (field === 'birthDate') return isoOf(student.birthDate)
  return student[field] ?? null
}

function fileValue(values: RowValues, field: StoredField): unknown {
  if (field === 'birthDate') return isoOf(values.birthDate)
  return values[field] ?? null
}

function changesOf(plan: RowPlan) {
  const student = plan.student!
  for (const field of STORED_FIELDS) {
    if (plan.values[field] === undefined) continue
    const from = storedValue(student, field)
    const to = fileValue(plan.values, field)
    // A NIS that differs only in letter case is the same NIS (D-686).
    const same =
      field === 'nis' && typeof from === 'string' && typeof to === 'string'
        ? nisKey(from) === nisKey(to)
        : from === to
    if (!same) plan.changes[field] = { from, to }
  }
}

function placement(plan: RowPlan, state: SchoolState) {
  const name = plan.values.className
  if (name === undefined) return
  if (state.yearProblem) {
    addWarning(plan, 'className', state.yearProblem, { year: state.year?.name ?? '' })
    return
  }
  const schoolClass = state.classes.get(nameKey(name))
  if (!schoolClass) {
    addError(plan, 'className', 'class_not_found', { name, year: state.year!.name })
    return
  }
  if (plan.student && state.leftSchool.has(plan.student.id)) {
    addWarning(plan, 'className', 'left_school')
    return
  }
  const current = plan.student ? state.classOf.get(plan.student.id) : undefined
  if (current) {
    if (current.id !== schoolClass.id) {
      addWarning(plan, 'className', 'class_differs', { name: current.name, year: state.year!.name })
    }
    return
  }
  plan.placeClass = schoolClass
}

function outcomeOf(plan: RowPlan): keyof Omit<ImportCounts, 'placed'> {
  if (failed(plan)) return 'wrong'
  if (!plan.student) return 'add'
  return Object.keys(plan.changes).length > 0 || plan.placeClass ? 'update' : 'unchanged'
}

/** Every row checked against the school's pupils; nothing written. */
async function planImport(sheet: ImportSheet<ImportField>, t: Translate) {
  const now = today()
  const parsers = parsersOf(t)
  const state = await schoolState(now)
  const plans = sheet.rows.map((row) => parseRow(row, parsers, now))

  const usable = () => plans.filter((plan) => !failed(plan))
  flagShared(usable(), (plan) => plan.values.nisn ?? null, 'nisn', 'duplicate_in_file')
  flagShared(
    usable(),
    (plan) => (plan.values.nis ? nisKey(plan.values.nis) : null),
    'nis',
    'duplicate_in_file'
  )
  for (const plan of usable()) match(plan, state)
  flagShared(
    usable(),
    (plan) => (plan.student ? String(plan.student.id) : null),
    null,
    'same_pupil_twice'
  )
  flagShared(
    usable().filter((plan) => !plan.student),
    (plan) => (plan.values.name ? nameBirthKey(plan.values.name, plan.values.birthDate) : null),
    'name',
    'duplicate_in_file'
  )
  for (const plan of plans) {
    if (failed(plan)) continue
    if (plan.student) changesOf(plan)
    else if (state.names.has(nameKey(plan.values.name!))) addWarning(plan, 'name', 'similar_name')
    placement(plan, state)
  }
  return { plans, state }
}

function reportOf(plans: RowPlan[], saved: boolean, t: Translate): ImportReport {
  const counts: ImportCounts = { add: 0, update: 0, unchanged: 0, wrong: 0, placed: 0 }
  const headings = new Map(importColumns(t).map((column) => [column.key, column.heading]))
  const issues: ImportIssue[] = []
  for (const plan of plans) {
    const outcome = outcomeOf(plan)
    counts[outcome]++
    if (outcome !== 'wrong' && plan.placeClass) counts.placed++
    for (const issue of plan.issues) {
      issues.push({
        row: plan.row,
        column: issue.field ? headings.get(issue.field)! : null,
        kind: issue.kind,
        reason: issue.reason,
        message: t(`${IMPORT_LANG}.reasons.${issue.reason}`, issue.params ?? {}),
      })
    }
  }
  return {
    saved,
    counts,
    issues: issues.slice(0, MAX_ISSUES),
    issuesHidden: Math.max(issues.length - MAX_ISSUES, 0),
  }
}

// ---------------------------------------------------------------------------
// Entry points

function schoolId(): number {
  const id = SchoolContext.current()?.schoolId
  if (id === null || id === undefined) throw new MissingSchoolContextException()
  return id
}

/** `students.import.max_rows` for the context's school (D-687). */
export function maxImportRows(): Promise<number> {
  return settings.get<number>('students.import.max_rows', { schoolId: schoolId() })
}

export interface ImportUpload {
  bytes: Buffer
  fileName: string
}

async function readUpload(upload: ImportUpload, t: Translate) {
  return readImportSheet(upload.bytes, upload.fileName, importColumns(t), {
    maxRows: await maxImportRows(),
  })
}

/** The preview: counts and row messages; saves nothing. */
export async function previewImport(upload: ImportUpload, t: Translate): Promise<ImportReport> {
  const sheet = await readUpload(upload, t)
  return tenantTransaction(async () => {
    const { plans } = await planImport(sheet, t)
    return reportOf(plans, false, t)
  })
}

function snapshotOf(values: RowValues) {
  const snapshot: Record<string, unknown> = {}
  for (const field of STORED_FIELDS) {
    const value = fileValue(values, field)
    if (value !== null) snapshot[field] = value
  }
  return snapshot
}

async function saveRow(plan: RowPlan, state: SchoolState, groupId: string) {
  const { values } = plan
  let student = plan.student
  if (!student) {
    student = await Student.create({
      name: values.name!,
      gender: values.gender!,
      nisn: values.nisn ?? null,
      nis: values.nis ?? null,
      birthDate: values.birthDate ?? null,
      religion: values.religion ?? null,
      parentName: values.parentName ?? null,
      parentWhatsapp: values.parentWhatsapp ?? null,
      address: values.address ?? null,
    })
    await logStudentData({
      action: 'student.created',
      subjectType: 'student',
      subjectId: student.id,
      studentId: student.id,
      changes: snapshotOf(values),
      groupId,
    })
  } else if (Object.keys(plan.changes).length > 0) {
    for (const field of Object.keys(plan.changes) as StoredField[]) {
      ;(student as unknown as Record<string, unknown>)[field] = values[field]
    }
    await student.save()
    await logStudentData({
      action: 'student.updated',
      subjectType: 'student',
      subjectId: student.id,
      studentId: student.id,
      changes: plan.changes,
      groupId,
    })
  }
  // *Tetapkan* may have made the pupil leave since the rows were checked:
  // under the pupil's lock the answer holds until this import commits.
  if (plan.placeClass && plan.student) {
    await lockStudent(student.id)
    const left = await pupilsWhoLeft(state, student.id)
    const later = await pupilsEnteringLater(state, student.id)
    if (left.length > 0 || later.length > 0) {
      addWarning(plan, 'className', 'left_school')
      plan.placeClass = null
    }
  }
  if (plan.placeClass) {
    await enrol({
      studentId: student.id,
      classId: plan.placeClass.id,
      startedOn: state.startsOn,
      groupId,
    })
  }
}

/**
 * *Simpan*: reads the file again and saves the rows that pass in one
 * tenant transaction under the school's import lock. A clash the checks
 * could not see (another change at the same moment) rolls everything
 * back as a `StudentRuleError` (`nisn_taken`, `nis_taken`).
 */
export async function applyImport(upload: ImportUpload, t: Translate): Promise<ImportReport> {
  const sheet = await readUpload(upload, t)
  try {
    return await tenantTransaction(async (trx) => {
      await trx.rawQuery('SELECT pg_advisory_xact_lock(hashtext(?))', [
        `students_import:${schoolId()}`,
      ])
      const { plans, state } = await planImport(sheet, t)
      const groupId = randomUUID()
      for (const plan of plans) {
        if (!failed(plan)) await saveRow(plan, state, groupId)
      }
      return reportOf(plans, true, t)
    })
  } catch (error) {
    throw studentDbError(error)
  }
}

/** The template: headings only, column formats below them (D-150, D-103). */
export async function importTemplateFile(t: Translate): Promise<Buffer> {
  return importTemplate(t(`${IMPORT_LANG}.template.sheet`), importColumns(t), await maxImportRows())
}
