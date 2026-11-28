import db from '@adonisjs/lucid/services/db'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import type { GradeSubject } from '../curriculum/subjects_for_grade.js'
import type { ClassSubjects, SchoolPolicyInput } from '../school_year/class_subjects.js'
import type AcademicYear from '../school_year/models/academic_year.js'
import type { ClassRules, RuleContext, RuleRow } from './rules.js'
import { parseClock } from './time.js'
import type { PlainRow, SlotKind } from './types.js'

/**
 * Everything the timetable rules need for one academic year: its
 * classes, the subjects each class takes with their allocation
 * (`SubjectsForGrade`, D-230), the teacher of each subject
 * (`teaching_assignments`, D-249) and every row of the year. Teacher
 * clashes are checked across the whole year (D-248). Runs inside a
 * tenant transaction of the school.
 *
 * Rows are read as plain objects, not Lucid models (R2-13): a year
 * holds a few hundred timetable rows, and hydrating them into models
 * was most of the timetable pages' CPU time. Writes still go through
 * the models (`TimetableSlot`); every read here names the school, like
 * the models' app scope, and row-level security applies underneath.
 */

export interface TimetableDeps {
  classSubjects: ClassSubjects
  school: SchoolPolicyInput
}

export interface SubjectInfo {
  id: number
  code: string
  name: string
  religion: string | null
}

/** A class of the year, as the timetable pages need it. */
export interface ClassInfo {
  id: number
  publicId: string
  name: string
  grade: number
  homeroomTeacherId: number | null
}

export interface ClassState {
  model: ClassInfo
  rules: ClassRules
  /** Subjects the class takes, in curriculum order. */
  subjects: GradeSubject[]
}

/** A stored timetable row: the rule row (times in minutes) plus what the pages show. */
export interface SlotRow extends RuleRow {
  id: number
  publicId: string
  periodNo: number
  isLocked: boolean
}

export interface YearState {
  year: AcademicYear
  classes: Map<number, ClassState>
  /** Every row of the year, by weekday, start time and id. */
  slots: SlotRow[]
  context: RuleContext
  subjects: Map<number, SubjectInfo>
  teacherNames: Map<number, string>
}

/** A stored row in the shape the rules read; the row already is one. */
export function ruleRowOf(slot: SlotRow): RuleRow {
  return slot
}

/** Only the row's timetable data, times in minutes (draft input and results). */
export function plainOf(slot: SlotRow): PlainRow {
  return {
    weekday: slot.weekday,
    start: slot.start,
    end: slot.end,
    kind: slot.kind,
    label: slot.label,
    subjectId: slot.subjectId,
    jp: slot.jp,
  }
}

interface SlotRecord {
  id: number
  public_id: string
  class_id: number
  weekday: number
  period_no: number
  starts_at: string
  ends_at: string
  kind: SlotKind
  label: string | null
  subject_id: number | null
  jp: number
  is_locked: boolean
}

function slotRowOf(record: SlotRecord): SlotRow {
  return {
    key: String(record.id),
    id: record.id,
    publicId: record.public_id,
    classId: record.class_id,
    weekday: record.weekday,
    periodNo: record.period_no,
    start: parseClock(record.starts_at)!,
    end: parseClock(record.ends_at)!,
    kind: record.kind,
    label: record.label,
    subjectId: record.subject_id,
    jp: record.jp,
    isLocked: record.is_locked,
  }
}

function tenantClient() {
  const scope = SchoolContext.current()
  if (!scope?.trx || scope.schoolId === null) throw new MissingSchoolContextException()
  return { trx: scope.trx, schoolId: scope.schoolId }
}

export async function loadYearState(
  deps: TimetableDeps,
  year: AcademicYear,
  options: { lockSlots?: boolean } = {}
): Promise<YearState> {
  const { trx, schoolId } = tenantClient()
  const classRecords = (await trx
    .from('classes')
    .where('school_id', schoolId)
    .where('academic_year_id', year.id)
    .orderBy('grade', 'asc')
    .orderBy('name', 'asc')
    .select('id', 'public_id', 'name', 'grade', 'homeroom_teacher_id')) as {
    id: number
    public_id: string
    name: string
    grade: number
    homeroom_teacher_id: number | null
  }[]
  const classIds = classRecords.map((row) => row.id)

  const slotQuery = trx
    .from('timetable_slots')
    .where('school_id', schoolId)
    .whereIn('class_id', classIds.length > 0 ? classIds : [0])
    .orderBy('weekday', 'asc')
    .orderBy('starts_at', 'asc')
    .orderBy('id', 'asc')
    .select(
      'id',
      'public_id',
      'class_id',
      'weekday',
      'period_no',
      'starts_at',
      'ends_at',
      'kind',
      'label',
      'subject_id',
      'jp',
      'is_locked'
    )
  if (options.lockSlots) slotQuery.forUpdate()
  const assignmentQuery =
    classIds.length === 0
      ? Promise.resolve([])
      : trx
          .from('teaching_assignments')
          .where('school_id', schoolId)
          .whereIn('class_id', classIds)
          .select('class_id', 'subject_id', 'teacher_id')
  // Queries on one transaction run one after another; the curriculum
  // lists come from the process cache, so they are ready in the meantime.
  const grades = [...new Set(classRecords.map((row) => row.grade))]
  const [slotRecords, assignments, lists] = await Promise.all([
    slotQuery as Promise<SlotRecord[]>,
    assignmentQuery as Promise<{ class_id: number; subject_id: number; teacher_id: number }[]>,
    Promise.all(grades.map((grade) => deps.classSubjects.forGrade(deps.school, year.name, grade))),
  ])
  const slots = slotRecords.map(slotRowOf)
  const byGrade = new Map(grades.map((grade, index) => [grade, lists[index].subjects]))

  const subjects = new Map<number, SubjectInfo>()
  for (const list of byGrade.values()) {
    for (const subject of list) {
      subjects.set(subject.subjectId, {
        id: subject.subjectId,
        code: subject.code,
        name: subject.name,
        religion: subject.religion,
      })
    }
  }
  const missing = new Set<number>()
  for (const row of slots) {
    if (row.subjectId !== null && !subjects.has(row.subjectId)) missing.add(row.subjectId)
  }
  for (const row of assignments) {
    if (!subjects.has(row.subject_id)) missing.add(row.subject_id)
  }
  const teacherIds = [...new Set(assignments.map((row) => row.teacher_id))]
  // Subjects and users are not school-owned; they are read on the owner
  // connection as before (R1-01, D-470).
  const [missingSubjects, users] = await Promise.all([
    missing.size === 0
      ? []
      : (db
          .from('subjects')
          .whereIn('id', [...missing])
          .select('id', 'code', 'name', 'religion') as Promise<
          { id: number; code: string; name: string; religion: string | null }[]
        >),
    teacherIds.length === 0
      ? []
      : (db.from('users').whereIn('id', teacherIds).select('id', 'name') as Promise<
          { id: number; name: string }[]
        >),
  ])
  for (const subject of missingSubjects) {
    subjects.set(subject.id, {
      id: subject.id,
      code: subject.code,
      name: subject.name,
      religion: subject.religion ?? null,
    })
  }

  const teacherOfClass = new Map<number, Map<number, number>>()
  for (const row of assignments) {
    let teacherOf = teacherOfClass.get(row.class_id)
    if (!teacherOf) {
      teacherOf = new Map()
      teacherOfClass.set(row.class_id, teacherOf)
    }
    teacherOf.set(row.subject_id, row.teacher_id)
  }

  const classStates = new Map<number, ClassState>()
  for (const record of classRecords) {
    const list = byGrade.get(record.grade) ?? []
    classStates.set(record.id, {
      model: {
        id: record.id,
        publicId: record.public_id,
        name: record.name,
        grade: record.grade,
        homeroomTeacherId: record.homeroom_teacher_id,
      },
      subjects: list,
      rules: {
        id: record.id,
        name: record.name,
        taken: new Map(list.map((subject) => [subject.subjectId, subject.jpPerWeek])),
        teacherOf: teacherOfClass.get(record.id) ?? new Map(),
      },
    })
  }

  return {
    year,
    classes: classStates,
    slots,
    subjects,
    teacherNames: new Map(users.map((user) => [user.id, user.name])),
    context: {
      classes: new Map([...classStates].map(([id, state]) => [id, state.rules])),
      religionOf: new Map([...subjects].map(([id, info]) => [id, info.religion])),
    },
  }
}
