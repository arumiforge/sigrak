/**
 * What the pages about drafts work out from their props (RS-91 part c1,
 * D-697). No imports, so the unit tests load it as it is.
 */

type Leaving = { kind: string; status: string; fromClass: string | null }

/**
 * A leaving that takes the pupil out of no class: it was made before the
 * first day, so its `effectiveOn` is the day it was made, not a last day.
 */
export const leavesNoClass = ({ kind, fromClass }: Omit<Leaving, 'status'>) =>
  kind === 'leave' && fromClass === null

/**
 * An open leaving made before the first day while nothing is left to
 * cancel: the pupil has started since, so it cannot be set any more.
 */
export const startedSince = (movement: Leaving & { planned: object | null }) =>
  leavesNoClass(movement) && movement.status !== 'applied' && movement.planned === null

/**
 * Whether a pupil moving on `day` surely comes from the class of
 * `rollDate`. That class runs to the end of its school year, so the
 * later days of the same year are certain. An earlier day may belong to
 * another class, on `rollDate` itself the class may have only begun, and
 * another year has a class of its own.
 */
export const leavesClassOfRollDate = (
  day: string | null,
  rollDate: string | null,
  /** The school year of the new class, its first and last day. */
  year: { startsOn: string; endsOn: string } | undefined
) =>
  Boolean(
    day && rollDate && year && year.startsOn <= rollDate && rollDate < day && day <= year.endsOn
  )
