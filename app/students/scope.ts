import type { HttpContext } from '@adonisjs/core/http'
import { effectiveRolesOf } from '../school_roles/access.js'

/**
 * Which pupils a request may see on the pupil pages (D-694): the
 * operator and the principal every pupil of the school, a teacher only
 * the pupils on the roll today in a class they are Wali kelas of, and
 * everybody else none. Guru piket, Wakil kepala and Guru BK add nothing.
 */
export type PupilScope =
  { kind: 'school' } | { kind: 'homeroom'; classIds: number[] } | { kind: 'none' }

export async function pupilScopeOf(ctx: HttpContext): Promise<PupilScope> {
  const { roles, homeroomClassIds } = await effectiveRolesOf(ctx)
  if (roles.has('operator') || roles.has('principal')) return { kind: 'school' }
  if (homeroomClassIds.size > 0) return { kind: 'homeroom', classIds: [...homeroomClassIds] }
  return { kind: 'none' }
}
