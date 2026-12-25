import StudentPhoto from '#models/student_photo'
import { deleteFile, type StoredFile } from '#services/storage/storage'
import type { StoragePurpose } from '#services/storage/purposes'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * The storage purpose of pupils' photos: personal data, so always the
 * private disk. The upload (RS-91 part c2) stores with this constant
 * too, so a photo is always found where it was put.
 */
export const STUDENT_PHOTO_PURPOSE: StoragePurpose = 'evidence'

/**
 * Takes the pupil's photo row away in the open tenant transaction and
 * returns the file it named, or null when there is no photo. The file
 * itself is still there: the caller deletes it with `deletePhotoFile`
 * as the last step before the commit, so that a write that fails
 * earlier keeps the photo. The caller locks the pupil first
 * (`lockStudent`), as an upload must, so no photo slips in between.
 */
export function detachStudentPhoto(studentId: number): Promise<StoredFile | null> {
  return tenantTransaction(async () => {
    const photo = await StudentPhoto.query().where('student_id', studentId).forUpdate().first()
    if (!photo) return null
    await photo.delete()
    return { purpose: STUDENT_PHOTO_PURPOSE, key: photo.storageKey }
  })
}

/** Deletes the file of a detached photo; an error must undo the transaction. */
export async function deletePhotoFile(file: StoredFile | null): Promise<void> {
  if (file) await deleteFile(file)
}
