import { DateTime } from 'luxon'
import Student from '#models/student'
import StudentMovement, {
  type DeleteReason,
  LEAVE_REASONS,
  type LeaveReason,
  type MovementKind,
  type MovementReason,
} from '#models/student_movement'
import type Enrollment from '#models/enrollment'
import { MissingSchoolContextException, SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { today } from '../school_year/academic_years.js'
import SchoolClass from '../school_year/models/school_class.js'
import { logStudentData } from './data_log.js'
import { deleteStudent } from './deletion.js'
import {
  assertMovable,
  cancelAllEnrollments,
  enrol,
  isBeforeFirstDay,
  leaveBeforeFirstDay,
  leaveSchool,
  leavingWay,
  lockStudent,
  moveClass,
  planBeforeFirstDay,
  planLeaving,
} from './enrollments.js'
import { studentDbError, StudentRuleError } from './errors.js'
import {
  deleteReasonsOf,
  hasStartAhead,
  type PupilHistory,
  pupilHistory,
  type RuleDays,
  ruleDays,
  statusOf,
} from './pupil_state.js'

/**
 * Drafts about one pupil (D-304, D-695, D-697): the operator prepares,
 * edits, submits and removes one, the principal applies or returns it,
 * and nothing about the pupil changes before `applyMovement`.
 *
 *     draft ──submit──► submitted ──apply──► applied (final)
 *       ▲                 │    ▲
 *       └──save unsubmitted┘    └──submit── returned ◄──return── submitted
 *
 * **Rights.** The routes check who prepares (operator) and who decides
 * (principal). These services hold the rest: the school (another
 * school's pupil or draft is a 404), the status, the `revision` the page
 * showed, and that the account that submitted a draft does not apply it.
 *
 * **One lock order:** the pupil's row, then the draft, then the
 * enrolments. Every write takes them in this order in one tenant
 * transaction and reads the draft again under the lock, so two presses
 * at once run one after the other and the second finds the draft
 * applied.
 *
 * **`revision`** goes up with every edit and when the draft is returned,
 * so a page opened before that cannot write any more.
 *
 * The rules are checked when a draft is saved, for an early answer, and
 * again when it is applied, since the pupil may have changed meanwhile.
 * Every refusal is a `StudentRuleError`, its `field` named as in the
 * form: `class`, `effectiveOn`, `reason`, `note`.
 */

/** The longest note; the database holds the same limit. */
export const MAX_NOTE = 500

export interface MovementInput {
  /** Public id of the class; `enter` and `move`. */
  class?: string | null
  /**
   * First day in the class (`enter`, `move`) or last day on the roll
   * (`leave`; ignored for a leaving before the first day, which takes today).
   */
  effectiveOn?: DateTime | null
  /** `leave` and `delete`. */
  reason?: MovementReason | null
  note?: string | null
  /** Also hand the draft to the principal. */
  submit: boolean
}

export interface AppliedMovement {
  kind: MovementKind
  /** False when the draft was applied before, so this call changed nothing. */
  changed: boolean
  /** The pupil's public id, or null when the record was deleted. */
  studentPublicId: string | null
}

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** The field names of the enrolment service, as the draft's form calls them. */
const FORM_FIELDS: Record<string, string> = {
  classId: 'class',
  startedOn: 'effectiveOn',
  startsOn: 'effectiveOn',
  endedOn: 'effectiveOn',
}

const iso = (date: DateTime) => date.toISODate()!

/** One tenant transaction whose errors name the form's fields and hold no pupil data. */
async function transaction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await tenantTransaction(work)
  } catch (error) {
    const mapped = studentDbError(error)
    if (mapped instanceof StudentRuleError && mapped.field && FORM_FIELDS[mapped.field]) {
      throw new StudentRuleError(mapped.reason, FORM_FIELDS[mapped.field], mapped.params)
    }
    throw mapped
  }
}

/** The acting account; a draft always names who did what. */
function actorId(): number {
  const userId = SchoolContext.current()?.userId
  if (userId === null || userId === undefined) throw new MissingSchoolContextException()
  return userId
}

function cleanNote(note: string | null | undefined): string | null {
  const text = note?.replaceAll('\0', '').trim() || null
  if (text && [...text].length > MAX_NOTE) {
    throw new StudentRuleError('note_too_long', 'note', { max: MAX_NOTE })
  }
  return text
}

/**
 * Locks the pupil, then the draft, and reads the draft again under the
 * lock. 404 for a draft of another school, and for one that was removed
 * while waiting.
 */
async function lockMovement(publicId: string) {
  const found = await StudentMovement.query()
    .select('id', 'student_id')
    .where('public_id', publicId)
    .firstOrFail()
  const student = await lockStudent(found.studentId)
  const movement = await StudentMovement.query().where('id', found.id).forUpdate().firstOrFail()
  return { student, movement }
}

function assertRevision(movement: StudentMovement, revision: number) {
  if (movement.revision !== revision) throw new StudentRuleError('movement_changed')
}

/** What the log says about a draft: never its notes, which are free text about a child. */
function logMovement(
  action: 'created' | 'updated' | 'submitted' | 'returned' | 'removed' | 'applied',
  movement: StudentMovement
) {
  return logStudentData({
    action: `movement.${action}`,
    subjectType: 'movement',
    subjectId: movement.id,
    studentId: movement.studentId,
    changes: {
      kind: movement.kind,
      status: movement.status,
      classId: movement.classId,
      effectiveOn: movement.effectiveOn ? iso(movement.effectiveOn) : null,
      reason: movement.reason,
      revision: movement.revision,
    },
  })
}

/* ----------------------------------------------------------------------
 * Rules
 * -------------------------------------------------------------------- */

/** What a draft would do, with everything its kind needs. */
type Proposal =
  | { kind: 'enter' | 'move'; schoolClass: SchoolClass; effectiveOn: DateTime }
  /** `beforeFirstDay`: nothing ends, only what has not started is cancelled (D-697). */
  | { kind: 'leave'; effectiveOn: DateTime; reason: LeaveReason; beforeFirstDay: boolean }
  | { kind: 'wrong_input' }
  | { kind: 'delete'; reason: DeleteReason }

async function classWithYear(column: 'id' | 'public_id', value: string | number | null) {
  if (value === null) throw new StudentRuleError('class_not_found', 'class')
  const schoolClass = await SchoolClass.query().where(column, value).preload('academicYear').first()
  if (!schoolClass) throw new StudentRuleError('class_not_found', 'class')
  return schoolClass
}

/** Reads the form's fields the kind uses; the others are ignored. */
async function readProposal(
  kind: MovementKind,
  input: MovementInput,
  { rows }: PupilHistory<Enrollment>,
  { now }: RuleDays
): Promise<Proposal> {
  if (kind === 'wrong_input') return { kind }
  if (kind === 'delete') {
    if (!input.reason) throw new StudentRuleError('reason_required', 'reason')
    return { kind, reason: input.reason as DeleteReason }
  }
  const needsClass = kind !== 'leave'
  if (needsClass && !input.class) throw new StudentRuleError('class_required', 'class')
  const beforeFirstDay = !needsClass && leavingWay(rows, now) === 'before_first_day'
  const effectiveOn = beforeFirstDay ? now : input.effectiveOn
  if (!effectiveOn?.isValid) throw new StudentRuleError('date_required', 'effectiveOn')
  if (needsClass) {
    const publicId = UUID.test(input.class!) ? input.class! : null
    return { kind, schoolClass: await classWithYear('public_id', publicId), effectiveOn }
  }
  if (!(LEAVE_REASONS as readonly unknown[]).includes(input.reason)) {
    throw new StudentRuleError('reason_required', 'reason')
  }
  return { kind, effectiveOn, reason: input.reason as LeaveReason, beforeFirstDay }
}

/** The proposal a stored draft holds (its CHECKs promise the fields of its kind). */
async function storedProposal(
  movement: StudentMovement,
  { rows }: PupilHistory<Enrollment>
): Promise<Proposal> {
  const { kind } = movement
  if (kind === 'wrong_input') return { kind }
  if (kind === 'delete') return { kind, reason: movement.reason as DeleteReason }
  const effectiveOn = movement.effectiveOn!
  if (kind === 'leave') {
    const beforeFirstDay = isBeforeFirstDay(rows, effectiveOn)
    return { kind, effectiveOn, reason: movement.reason as LeaveReason, beforeFirstDay }
  }
  return { kind, schoolClass: await classWithYear('id', movement.classId), effectiveOn }
}

/**
 * Throws when the proposal does not fit the pupil as it stands. A
 * leaving date still to come is fine here: only applying waits for it.
 */
function assertPossible(
  proposal: Proposal,
  history: PupilHistory<Enrollment>,
  days: RuleDays
): void {
  const { rows } = history
  switch (proposal.kind) {
    case 'enter':
      if (statusOf(history, days.date) === 'placed') throw new StudentRuleError('already_placed')
      assertClassDates(proposal, rows)
      if (hasStartAhead(rows, days.now)) throw new StudentRuleError('movement_not_possible')
      return
    case 'move':
      assertMove(proposal, rows)
      return
    case 'leave':
      if (proposal.beforeFirstDay) planBeforeFirstDay(rows, proposal.effectiveOn, days.now)
      else planLeaving(rows, proposal.effectiveOn, days.now)
      return
    case 'wrong_input':
      if (rows.length === 0) throw new StudentRuleError('nothing_to_cancel')
      if (rows.some((row) => row.schoolClass.academicYear.isClosed)) {
        throw new StudentRuleError('closed_year')
      }
      return
    case 'delete':
      if (!deleteReasonsOf(history, days).includes(proposal.reason)) {
        throw new StudentRuleError('delete_not_allowed', 'reason')
      }
  }
}

interface ClassFrom {
  schoolClass: SchoolClass
  effectiveOn: DateTime
}

function assertMove(target: ClassFrom, rows: Enrollment[]) {
  const day = iso(target.effectiveOn)
  const current = rows.find((row) => iso(row.startedOn) <= day && iso(row.endedOn) >= day)
  assertMovable(current ?? null, target.schoolClass.id, target.effectiveOn)
  assertClassDates(
    target,
    rows.filter((row) => row !== current)
  )
}

/**
 * Whether a pupil with these uncancelled enrolments (oldest first, with
 * class and year) can move to the class on some day. Only the last
 * enrolment in the class's school year can be moved within it, and when
 * any day works, its last day does.
 */
export function canMoveTo(schoolClass: SchoolClass, rows: Enrollment[]): boolean {
  const last = rows.findLast((row) => row.schoolClass.academicYearId === schoolClass.academicYearId)
  if (!last) return false
  try {
    assertMove({ schoolClass, effectiveOn: last.endedOn }, rows)
    return true
  } catch (error) {
    if (error instanceof StudentRuleError) return false
    throw error
  }
}

/** From the first day to the end of the class's open year, without another enrolment (`others`) in it. */
function assertClassDates({ schoolClass, effectiveOn }: ClassFrom, others: Enrollment[]) {
  const { academicYear } = schoolClass
  if (academicYear.isClosed) throw new StudentRuleError('closed_year', 'class')
  const from = iso(effectiveOn)
  const until = iso(academicYear.endsOn)
  if (from < iso(academicYear.startsOn) || from > until) {
    throw new StudentRuleError('outside_school_year', 'effectiveOn')
  }
  if (others.some((row) => iso(row.startedOn) <= until && iso(row.endedOn) >= from)) {
    throw new StudentRuleError('overlap', 'effectiveOn')
  }
}

const NOT_YET = 'not_yet'
export type ApplyBlockedReason = 'own_draft' | typeof NOT_YET

/**
 * Why this account cannot apply the draft now, whatever its role: it
 * submitted the draft itself, or a leaving pupil's last day has not come.
 */
export function applyBlockedReason(
  movement: Pick<StudentMovement, 'kind' | 'submittedBy' | 'effectiveOn'>,
  userId: number,
  now = today()
): ApplyBlockedReason | null {
  if (movement.submittedBy === userId) return 'own_draft'
  if (movement.kind === 'leave' && iso(movement.effectiveOn!) > iso(now)) return NOT_YET
  return null
}

/* ----------------------------------------------------------------------
 * The operator
 * -------------------------------------------------------------------- */

/** The columns a proposal fills; the others are null, as the CHECKs ask. */
function columnsOf(proposal: Proposal) {
  return {
    classId: 'schoolClass' in proposal ? proposal.schoolClass.id : null,
    effectiveOn: 'effectiveOn' in proposal ? proposal.effectiveOn : null,
    reason: 'reason' in proposal ? proposal.reason : null,
  }
}

/** Starts a draft for the pupil; `movement_open` while another one is not applied. */
export function prepareMovement(
  studentPublicId: string,
  input: MovementInput & { kind: MovementKind }
): Promise<StudentMovement> {
  return transaction(async () => {
    const actor = actorId()
    const found = await Student.query()
      .select('id')
      .where('public_id', studentPublicId)
      .firstOrFail()
    const student = await lockStudent(found.id)
    const open = await StudentMovement.query()
      .select('id')
      .where('student_id', student.id)
      .whereNot('status', 'applied')
      .first()
    if (open) throw new StudentRuleError('movement_open')

    const note = cleanNote(input.note)
    const history = await pupilHistory(student.id)
    const days = await ruleDays()
    const proposal = await readProposal(input.kind, input, history, days)
    assertPossible(proposal, history, days)

    const movement = await StudentMovement.create({
      studentId: student.id,
      kind: input.kind,
      ...columnsOf(proposal),
      note,
      returnNote: null,
      revision: 1,
      createdBy: actor,
      status: input.submit ? 'submitted' : 'draft',
      submittedBy: input.submit ? actor : null,
      submittedAt: input.submit ? DateTime.now() : null,
    })
    await logMovement(input.submit ? 'submitted' : 'created', movement)
    return movement
  })
}

/**
 * Saves a draft that is not applied. With `submit` it goes to the
 * principal (again); without it a submitted draft is taken back, while a
 * returned one stays returned, so the principal's note stays in view.
 */
export function updateMovement(
  publicId: string,
  input: MovementInput & { revision: number }
): Promise<StudentMovement> {
  return transaction(async () => {
    const actor = actorId()
    const { student, movement } = await lockMovement(publicId)
    if (movement.status === 'applied') throw new StudentRuleError('movement_applied')
    assertRevision(movement, input.revision)

    const note = cleanNote(input.note)
    const history = await pupilHistory(student.id)
    const days = await ruleDays()
    const proposal = await readProposal(movement.kind, input, history, days)
    assertPossible(proposal, history, days)

    movement.merge({ ...columnsOf(proposal), note, revision: movement.revision + 1 })
    if (input.submit) {
      movement.merge({ status: 'submitted', submittedBy: actor, submittedAt: DateTime.now() })
    } else if (movement.status === 'submitted') {
      movement.merge({ status: 'draft', submittedBy: null, submittedAt: null })
    }
    await movement.save()
    await logMovement(input.submit ? 'submitted' : 'updated', movement)
    return movement
  })
}

/** Removes a draft that is not applied. */
export function removeMovement(publicId: string, revision: number): Promise<void> {
  return transaction(async () => {
    const { movement } = await lockMovement(publicId)
    if (movement.status === 'applied') throw new StudentRuleError('movement_applied')
    assertRevision(movement, revision)
    await logMovement('removed', movement)
    await movement.delete()
  })
}

/* ----------------------------------------------------------------------
 * The principal
 * -------------------------------------------------------------------- */

/** Sends a submitted draft back to the operator with a note. */
export function returnMovement(
  publicId: string,
  input: { revision: number; note: string | null | undefined }
): Promise<StudentMovement> {
  return transaction(async () => {
    const actor = actorId()
    const { movement } = await lockMovement(publicId)
    if (movement.status === 'applied') throw new StudentRuleError('movement_applied')
    assertRevision(movement, input.revision)
    if (movement.status !== 'submitted') throw new StudentRuleError('movement_not_submitted')
    const returnNote = cleanNote(input.note)
    if (!returnNote) throw new StudentRuleError('note_required', 'note')

    movement.merge({
      status: 'returned',
      returnNote,
      returnedBy: actor,
      returnedAt: DateTime.now(),
      revision: movement.revision + 1,
    })
    await movement.save()
    await logMovement('returned', movement)
    return movement
  })
}

/**
 * *Tetapkan*: carries out a submitted draft, all of it or nothing. A
 * draft that is already applied changes nothing (`changed: false`); after
 * an applied deletion the draft is gone with the pupil, so a second press
 * is a 404.
 */
export function applyMovement(publicId: string, revision: number): Promise<AppliedMovement> {
  return transaction(async () => {
    const actor = actorId()
    const { student, movement } = await lockMovement(publicId)
    const { kind } = movement
    if (movement.status === 'applied') {
      return { kind, changed: false, studentPublicId: student.publicId }
    }
    assertRevision(movement, revision)
    if (movement.status !== 'submitted') throw new StudentRuleError('movement_not_submitted')
    const days = await ruleDays()
    const blocked = applyBlockedReason(movement, actor, days.now)
    if (blocked === 'own_draft') throw new StudentRuleError('own_draft')
    if (blocked === NOT_YET) throw new StudentRuleError('leaving_in_future', 'effectiveOn')

    const history = await pupilHistory(student.id)
    const proposal = await storedProposal(movement, history)
    assertPossible(proposal, history, days)

    if (proposal.kind === 'delete') {
      await deleteStudent(student, movement)
      return { kind, changed: true, studentPublicId: null }
    }
    await carryOut(proposal, student, movement)
    movement.merge({ status: 'applied', appliedBy: actor, appliedAt: DateTime.now() })
    await movement.save()
    await logMovement('applied', movement)
    return { kind, changed: true, studentPublicId: student.publicId }
  })
}

async function carryOut(
  proposal: Exclude<Proposal, { kind: 'delete' }>,
  student: Student,
  movement: StudentMovement
) {
  const studentId = student.id
  const movementId = movement.id
  switch (proposal.kind) {
    case 'enter':
      await enrol({
        studentId,
        classId: proposal.schoolClass.id,
        startedOn: proposal.effectiveOn,
        movementId,
      })
      return
    case 'move':
      await moveClass({
        studentId,
        classId: proposal.schoolClass.id,
        startsOn: proposal.effectiveOn,
        movementId,
      })
      return
    case 'leave':
      if (proposal.beforeFirstDay) {
        await leaveBeforeFirstDay({ studentId, since: proposal.effectiveOn, movementId })
        return
      }
      await leaveSchool({
        studentId,
        endedOn: proposal.effectiveOn,
        reason: proposal.reason,
        movementId,
      })
      return
    case 'wrong_input':
      await cancelAllEnrollments(studentId, { movementId })
  }
}
