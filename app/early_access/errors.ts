import { Exception } from '@adonisjs/core/exceptions'

/**
 * Errors of the early-access services (RS-32) that the controllers
 * turn into a plain message; the copy lives in
 * resources/lang/id/early_access.json.
 */
export class EarlyAccessError extends Exception {
  static status = 422
}

/** The beta places of this kind are all taken (D-498). */
export class QuotaFullError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_QUOTA_FULL'
  constructor(
    readonly used: number,
    readonly quota: number
  ) {
    super('The early-access quota is full.')
  }
}

/** The application was already decided (two staff at once, or a stale page). */
export class ApplicationDecidedError extends EarlyAccessError {
  static status = 409
  static code = 'E_EARLY_ACCESS_DECIDED'
}

/** A school with this NPSN already uses SIGRAK. */
export class NpsnTakenError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_NPSN_TAKEN'
}

/** The kabupaten/kota is not a known regency. */
export class UnknownRegionError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_REGION'
}

/** The invitation is unknown, used, revoked or expired (one neutral answer). */
export class EarlyAccessInvitationUnavailableError extends EarlyAccessError {
  static status = 404
  static code = 'E_EARLY_ACCESS_INVITATION_UNAVAILABLE'
}

/** "Tambah hari akses awal" for a school or person without a beta period. */
export class NoBetaPeriodError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_NO_BETA'
}

/** The school of an invitation lies outside the link's region (D-502). */
export class OutsideInvitationRegionError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_OUTSIDE_REGION'
}

/** A region outside the staff member's scope, or "every region" while region-bound (D-502). */
export class RegionNotAllowedError extends EarlyAccessError {
  static status = 403
  static code = 'E_EARLY_ACCESS_REGION_NOT_ALLOWED'
}

/** The school's level is one SIGRAK does not offer yet, e.g. SMP/MTs before the joint launch (D-520, D-618). */
export class LevelNotOfferedError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_LEVEL_NOT_OFFERED'
}

/** A school is provisioned without a level; every school names its level (D-618). */
export class SchoolLevelMissingError extends EarlyAccessError {
  static code = 'E_EARLY_ACCESS_LEVEL_MISSING'
  constructor() {
    super('A school cannot be provisioned without its level.')
  }
}
