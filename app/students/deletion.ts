import type Student from '#models/student'
import type StudentMovement from '#models/student_movement'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { logStudentData } from './data_log.js'
import { deletePhotoFile, detachStudentPhoto } from './photos.js'

/**
 * Deletes a pupil's record for good (D-685, D-696, D-697), in the open
 * tenant transaction. The caller has locked the pupil and checked, under
 * that lock, that the reason of the submitted draft `movement` holds
 * (`applyMovement`).
 *
 * The order matters:
 * 1. a log row without personal data and without the pupil's key, so it
 *    survives; it names who submitted the draft and when, since the draft
 *    goes too;
 * 2. the pupil's pages in everyone's "Terakhir dibuka", looked up through
 *    the drafts, so before they go;
 * 3. the pupil with everything that cascades (enrolments, custom values,
 *    drafts, the change log);
 * 4. the photo file last: an error before it keeps the photo, and an
 *    error in it undoes the rest, so no file stays behind without a record.
 */
export function deleteStudent(
  student: Student,
  movement: Pick<StudentMovement, 'reason' | 'submittedBy' | 'submittedAt'>
): Promise<void> {
  return tenantTransaction(async (trx) => {
    await logStudentData({
      action: 'student.deleted',
      subjectType: 'student',
      subjectId: student.id,
      studentId: null,
      changes: {
        reason: movement.reason,
        submittedBy: movement.submittedBy,
        submittedAt: movement.submittedAt?.toISO() ?? null,
      },
    })
    await trx.rawQuery('SELECT forget_student_recent_items(?::uuid)', [student.publicId])
    const photo = await detachStudentPhoto(student.id)
    await student.delete()
    await deletePhotoFile(photo)
  })
}
