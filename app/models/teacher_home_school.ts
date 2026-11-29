import { TeacherHomeSchoolSchema } from '#database/schema'
import type { SchoolLevel } from '#models/school'

export type HomeSchoolSource = 'early_access_application' | 'early_access_invitation'

/**
 * The school an individual teacher teaches at (D-502): NPSN from the
 * directory (or typed with its kabupaten/kota), one row per user. It
 * gives the teacher an area for Penjualan and community links. B-01
 * (unclaimed school workspaces, D-500) builds on it later; see
 * app/early_access/home_school.ts.
 */
export default class TeacherHomeSchool extends TeacherHomeSchoolSchema {
  declare level: SchoolLevel | null
  declare source: HomeSchoolSource
}
