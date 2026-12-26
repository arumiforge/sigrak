import type { DateTime } from 'luxon'
import Enrollment from '#models/enrollment'
import Student from '#models/student'
import StudentMovement, {
  LEAVE_REASONS,
  type MovementKind,
  type MovementReason,
  type MovementStatus,
} from '#models/student_movement'
import type { ActiveMembership } from '#tenancy/active_membership'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../school_year/academic_years.js'
import SchoolClass from '../school_year/models/school_class.js'
import { isBeforeFirstDay, leavingWay } from './enrollments.js'
import { type ApplyBlockedReason, applyBlockedReason, canMoveTo } from './movements.js'
import {
  allowedKindsOf,
  deleteReasonsOf,
  type PlannedStart,
  plannedStart,
  pupilHistory,
  ruleDays,
  suggestedLastDay,
} from './pupil_state.js'
import { classNamesOn } from './pupils.js'

/**
 * Reading drafts about pupils for their pages (RS-91 part c1, D-695):
 * the list, one draft, and the form. Only the operator and the principal
 * get here (`requireDraftReader`, `requireRole` in the controller). Every
 * read runs in the school's tenant transaction and names its columns; no
 * model is serialised.
 */

export const MOVEMENTS_PER_PAGE = 50

type Reader = Pick<ActiveMembership, 'role' | 'userId'>

export interface MovementItem {
  publicId: string
  kind: MovementKind
  status: MovementStatus
  pupil: { publicId: string; name: string; nis: string | null }
  /**
   * The class the draft takes the pupil out of; null for `enter`, without
   * a class, and for a leaving before the first day (see `planned`).
   */
  fromClass: string | null
  /** `enter` and `move`. */
  toClass: string | null
  /** `YYYY-MM-DD`; `enter`, `move` and `leave`. */
  effectiveOn: string | null
  reason: MovementReason | null
  updatedAt: string
}

export interface MovementDetail extends MovementItem {
  revision: number
  note: string | null
  returnNote: string | null
  /** Names of accounts. */
  submittedBy: string | null
  submittedAt: string | null
  returnedAt: string | null
  appliedBy: string | null
  appliedAt: string | null
  /** An open `leave` draft that only cancels what has not started: the first of it. */
  planned: PlannedStart | null
}

export interface MovementFilters {
  status: 'open' | 'applied'
  page: number
}

export interface MovementForm {
  mode: 'create' | 'edit'
  kind: MovementKind
  pupil: { publicId: string; name: string; nis: string | null; className: string | null }
  /** `startsOn` and `endsOn` are the first and last day of the class's school year. */
  classes: { publicId: string; name: string; startsOn: string; endsOn: string }[]
  reasons: MovementReason[]
  movement: {
    publicId: string
    revision: number
    class: string | null
    effectiveOn: string | null
    reason: MovementReason | null
    note: string | null
    returnNote: string | null
    status: MovementStatus
  } | null
  defaults: { effectiveOn: string | null }
  /** `leave` before the first day: no date is asked, the server takes today. */
  planned: PlannedStart | null
}

const iso = (date: DateTime) => date.toISODate()!

/* ----------------------------------------------------------------------
 * Presenting
 * -------------------------------------------------------------------- */

const ITEM_COLUMNS = [
  'id',
  'public_id',
  'school_id',
  'student_id',
  'class_id',
  'kind',
  'status',
  'effective_on',
  'reason',
  'submitted_by',
  'applied_at',
  'updated_at',
] as const

function movementQuery() {
  return StudentMovement.query()
    .select(...ITEM_COLUMNS)
    .preload('student', (query) => query.select('id', 'public_id', 'name', 'nis'))
    .preload('schoolClass', (query) => query.select('id', 'name'))
}

/** An enrolment as `fromClassOf` needs it, with its class name. */
interface Stay {
  startedOn: string
  endedOn: string
  createdAt: number
  cancelledAt: number | null
  className: string
}

/** Every enrolment of these pupils, oldest first, cancelled ones included. */
async function staysOf(studentIds: number[]) {
  const stays = new Map<number, Stay[]>()
  if (studentIds.length === 0) return stays
  const rows = await Enrollment.query()
    .select(
      'enrollments.student_id',
      'enrollments.started_on',
      'enrollments.ended_on',
      'enrollments.created_at',
      'enrollments.cancelled_at',
      'classes.name as class_name'
    )
    .join('classes', 'classes.id', 'enrollments.class_id')
    .whereIn('enrollments.student_id', studentIds)
    .orderBy('enrollments.started_on', 'asc')
  for (const row of rows) {
    const stay = {
      startedOn: iso(row.startedOn),
      endedOn: iso(row.endedOn),
      createdAt: row.createdAt.toMillis(),
      cancelledAt: row.cancelledAt?.toMillis() ?? null,
      className: row.$extras.class_name as string,
    }
    stays.set(row.studentId, [...(stays.get(row.studentId) ?? []), stay])
  }
  return stays
}

/**
 * The class the pupil is (or, once applied, was) taken out of. An
 * applied "Salah input" cancelled the enrolments itself, so there it is
 * the latest one of those cancelled last before the draft was applied.
 * An applied leaving is read from the enrolments that stood at that
 * moment, whatever was cancelled or added since.
 */
function fromClassOf(movement: StudentMovement, stays: Stay[], now: string): string | null {
  const { kind, effectiveOn, appliedAt } = movement
  if (kind === 'enter') return null
  if (kind === 'wrong_input' && appliedAt) {
    const until = appliedAt.toMillis()
    const cancelled = stays.filter((stay) => stay.cancelledAt !== null && stay.cancelledAt <= until)
    const last = Math.max(...cancelled.map((stay) => stay.cancelledAt!))
    return cancelled.findLast((stay) => stay.cancelledAt === last)?.className ?? null
  }
  const leftAt = kind === 'leave' ? appliedAt?.toMillis() : undefined
  const standing = stays.filter(({ createdAt, cancelledAt }) =>
    leftAt === undefined
      ? cancelledAt === null
      : createdAt <= leftAt && (cancelledAt === null || cancelledAt > leftAt)
  )
  const day = effectiveOn ? iso(effectiveOn) : now
  const stay = standing.findLast(({ startedOn, endedOn }) => {
    if (kind === 'move') return startedOn < day
    // On no roll that day: a leaving before the first day takes the pupil out of no class.
    return startedOn <= day && (kind !== 'leave' || endedOn >= day)
  })
  // Without a date (deleting, "Salah input") a year still to come counts too.
  return (stay ?? (effectiveOn ? undefined : standing.at(0)))?.className ?? null
}

function movementItem(movement: StudentMovement, stays: Map<number, Stay[]>): MovementItem {
  const { student } = movement
  return {
    publicId: movement.publicId,
    kind: movement.kind,
    status: movement.status,
    pupil: { publicId: student.publicId, name: student.name, nis: student.nis },
    fromClass: fromClassOf(movement, stays.get(movement.studentId) ?? [], iso(today())),
    // The relation is null for the kinds without a class.
    toClass: (movement.schoolClass as SchoolClass | null)?.name ?? null,
    effectiveOn: movement.effectiveOn ? iso(movement.effectiveOn) : null,
    reason: movement.reason,
    updatedAt: movement.updatedAt.toISO()!,
  }
}

/* ----------------------------------------------------------------------
 * List
 * -------------------------------------------------------------------- */

/** Submitted drafts of the school, waiting for the principal. */
export function waitingMovements(): Promise<number> {
  return tenantTransaction(async () => {
    const { submitted } = await openCounts()
    return submitted
  })
}

async function openCounts() {
  const rows = await StudentMovement.query()
    .select('status')
    .whereNot('status', 'applied')
    .groupBy('status')
    .count('* as total')
  const totals = rows.map((row) => ({ status: row.status, total: Number(row.$extras.total) }))
  return {
    open: totals.reduce((sum, row) => sum + row.total, 0),
    submitted: totals.find((row) => row.status === 'submitted')?.total ?? 0,
  }
}

/** Whether the school has an active principal account, who alone can apply a draft. */
export function hasActivePrincipal(schoolId: number): Promise<boolean> {
  return tenantTransaction(async (trx) => {
    const row = await trx
      .from('school_memberships')
      .where({ school_id: schoolId, role: 'principal', status: 'active' })
      .select('id')
      .first()
    return Boolean(row)
  })
}

/** What waits for the reader comes first: submitted for the principal, returned for the operator. */
const OPEN_ORDER: Record<'principal' | 'operator', MovementStatus[]> = {
  principal: ['submitted', 'returned', 'draft'],
  operator: ['returned', 'draft', 'submitted'],
}

/** One page of drafts; a page past the end gives the last one. */
export function movementList(reader: Reader, { status, page }: MovementFilters) {
  return tenantTransaction(async () => {
    const applied = status === 'applied'
    const filtered = <Query extends ReturnType<typeof StudentMovement.query>>(query: Query) =>
      applied ? query.where('status', 'applied') : query.whereNot('status', 'applied')
    const counted = await filtered(StudentMovement.query()).count('* as total').first()
    const total = Number(counted?.$extras.total ?? 0)
    const lastPage = Math.max(1, Math.ceil(total / MOVEMENTS_PER_PAGE))
    const current = Math.min(page, lastPage)

    const query = filtered(movementQuery())
    if (applied) query.orderBy('applied_at', 'desc')
    else {
      const order = OPEN_ORDER[reader.role === 'principal' ? 'principal' : 'operator']
      query.orderByRaw('array_position(ARRAY[?, ?, ?]::text[], status::text)', order)
      query.orderBy('updated_at', 'desc')
    }
    const rows = await query
      .orderBy('id', 'desc')
      .limit(MOVEMENTS_PER_PAGE)
      .offset((current - 1) * MOVEMENTS_PER_PAGE)
    const stays = await staysOf(rows.map((row) => row.studentId))
    return {
      counts: await openCounts(),
      movements: {
        data: rows.map((row) => movementItem(row, stays)),
        meta: { total, page: current, perPage: MOVEMENTS_PER_PAGE, lastPage },
      },
    }
  })
}

/* ----------------------------------------------------------------------
 * One draft
 * -------------------------------------------------------------------- */

/** The class a stored draft cancels before the pupil's first day there. */
async function plannedOf(movement: StudentMovement): Promise<PlannedStart | null> {
  if (movement.kind !== 'leave' || movement.status === 'applied') return null
  const { rows } = await pupilHistory(movement.studentId)
  return isBeforeFirstDay(rows, movement.effectiveOn!) ? plannedStart(rows, today()) : null
}

/** One draft of the school and what this reader may do with it; 404 for any other. */
export function movementDetail(reader: Reader, publicId: string) {
  return tenantTransaction(async () => {
    const movement = await movementQuery()
      .select('revision', 'note', 'return_note', 'submitted_at', 'returned_at', 'applied_by')
      .where('public_id', publicId)
      .preload('submitter', (query) => query.select('id', 'name'))
      .preload('applier', (query) => query.select('id', 'name'))
      .firstOrFail()
    const stays = await staysOf([movement.studentId])

    const prepares = reader.role === 'operator' && movement.status !== 'applied'
    const decides = reader.role === 'principal' && movement.status === 'submitted'
    const blocked: ApplyBlockedReason | null = decides
      ? applyBlockedReason(movement, reader.userId)
      : null
    const detail: MovementDetail = {
      ...movementItem(movement, stays),
      revision: movement.revision,
      note: movement.note,
      returnNote: movement.returnNote,
      submittedBy: movement.submitter?.name ?? null,
      submittedAt: movement.submittedAt?.toISO() ?? null,
      returnedAt: movement.returnedAt?.toISO() ?? null,
      appliedBy: movement.applier?.name ?? null,
      appliedAt: movement.appliedAt?.toISO() ?? null,
      planned: await plannedOf(movement),
    }
    return {
      movement: detail,
      can: {
        edit: prepares,
        remove: prepares,
        apply: decides && blocked === null,
        return: decides,
      },
      applyBlockedReason: blocked,
    }
  })
}

/* ----------------------------------------------------------------------
 * Form
 * -------------------------------------------------------------------- */

/** The pupil's public id, or a 404 for one of another school. */
export function findPupil(publicId: string): Promise<Student> {
  return tenantTransaction(() =>
    Student.query()
      .select('id', 'public_id', 'name', 'nis')
      .where('public_id', publicId)
      .firstOrFail()
  )
}

/**
 * The classes a pupil can enter or move to: those of the open school
 * years that are not over, and for a move only those that some day can be
 * saved with, given the pupil's uncancelled enrolments (`rows`). `keepId`,
 * the class a stored draft names, always stays.
 */
async function classChoices(kind: MovementKind, keepId: number | null, rows: Enrollment[]) {
  if (kind !== 'enter' && kind !== 'move') return []
  const now = iso(today())
  const classes = await SchoolClass.query()
    .select('id', 'public_id', 'name', 'grade', 'academic_year_id')
    .preload('academicYear')
    .orderBy('grade', 'asc')
    .orderBy('name', 'asc')
  const offered = (schoolClass: SchoolClass) => {
    const { academicYear } = schoolClass
    if (academicYear.isClosed || iso(academicYear.endsOn) < now) return false
    return kind === 'enter' || canMoveTo(schoolClass, rows)
  }
  return classes
    .filter((schoolClass) => schoolClass.id === keepId || offered(schoolClass))
    .sort((a, b) => a.academicYear.startsOn.toMillis() - b.academicYear.startsOn.toMillis())
    .map(({ publicId, name, academicYear }) => ({
      publicId,
      name,
      startsOn: iso(academicYear.startsOn),
      endsOn: iso(academicYear.endsOn),
    }))
}

async function formFor(
  mode: MovementForm['mode'],
  kind: MovementKind,
  student: Student,
  movement: StudentMovement | null
): Promise<{ form: MovementForm; allowedKinds: MovementKind[] }> {
  const days = await ruleDays()
  const history = await pupilHistory(student.id)
  const names = await classNamesOn(days.date, [student.id], { kind: 'school' })
  const classes = await classChoices(kind, movement?.classId ?? null, history.rows)
  const beforeFirstDay =
    kind === 'leave' && leavingWay(history.rows, days.now) === 'before_first_day'
  let reasons: MovementReason[] = []
  if (kind === 'leave') reasons = [...LEAVE_REASONS]
  if (kind === 'delete') reasons = deleteReasonsOf(history, days)
  let effectiveOn: string | null = null
  if (kind === 'leave') effectiveOn = suggestedLastDay(history.rows, days.now)
  if (kind === 'enter' || kind === 'move') effectiveOn = days.date
  // Stored for a start that was still ahead, the day is no last day on the
  // roll once the pupil has started, so the suggested one takes its place.
  let storedOn = movement?.effectiveOn ? iso(movement.effectiveOn) : null
  if (kind === 'leave' && movement && isBeforeFirstDay(history.rows, movement.effectiveOn!)) {
    storedOn = effectiveOn
  }
  return {
    allowedKinds: allowedKindsOf(history, days),
    form: {
      mode,
      kind,
      pupil: {
        publicId: student.publicId,
        name: student.name,
        nis: student.nis,
        className: names.get(student.id) ?? null,
      },
      classes,
      reasons,
      movement: movement && {
        publicId: movement.publicId,
        revision: movement.revision,
        class: (movement.schoolClass as SchoolClass | null)?.publicId ?? null,
        effectiveOn: storedOn,
        reason: movement.reason,
        note: movement.note,
        returnNote: movement.returnNote,
        status: movement.status,
      },
      defaults: { effectiveOn },
      planned: beforeFirstDay ? plannedStart(history.rows, days.now) : null,
    },
  }
}

/**
 * The form of a new draft of `kind`, or why it cannot start now: the
 * pupil has an open draft, or the kind does not fit the pupil.
 */
export function newMovementForm(
  studentPublicId: string,
  kind: MovementKind
): Promise<{ form: MovementForm } | { refused: 'movement_open' | 'movement_not_possible' }> {
  return tenantTransaction(async () => {
    const student = await findPupil(studentPublicId)
    const open = await StudentMovement.query()
      .select('id')
      .where('student_id', student.id)
      .whereNot('status', 'applied')
      .first()
    if (open) return { refused: 'movement_open' as const }
    const { form, allowedKinds } = await formFor('create', kind, student, null)
    return allowedKinds.includes(kind) ? { form } : { refused: 'movement_not_possible' as const }
  })
}

/** The form of a stored draft, or null when it is applied and so final; 404 for any other. */
export function storedMovementForm(publicId: string): Promise<{ form: MovementForm | null }> {
  return tenantTransaction(async () => {
    const movement = await StudentMovement.query()
      .where('public_id', publicId)
      .preload('student', (query) => query.select('id', 'public_id', 'name', 'nis'))
      .preload('schoolClass', (query) => query.select('id', 'public_id'))
      .firstOrFail()
    if (movement.status === 'applied') return { form: null }
    const { form } = await formFor('edit', movement.kind, movement.student, movement)
    return { form }
  })
}
