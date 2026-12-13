/**
 * The school levels SIGRAK knows (D-521, D-618), the one `SchoolLevel`
 * type for server and browser. The facts of each level (grades, final
 * grade, phases, whether a school can choose it today) live in
 * `docs/data/profiles/levels.json` and are read through
 * `app/levels/level_service.ts`; the database holds the same list in
 * `school_levels` and `curriculum_phases`.
 *
 * No imports, so the browser reuses this file by relative path.
 */
export const SCHOOL_LEVELS = ['sd', 'mi', 'smp', 'mts'] as const
export type SchoolLevel = (typeof SCHOOL_LEVELS)[number]

export function isSchoolLevel(value: unknown): value is SchoolLevel {
  return typeof value === 'string' && (SCHOOL_LEVELS as readonly string[]).includes(value)
}

/** Curriculum phases (Permendikbudristek 12/2024 Pasal 9 ayat (2)): A–C for SD/MI, D for SMP/MTs. */
export const CURRICULUM_PHASES = ['A', 'B', 'C', 'D'] as const
export type Phase = (typeof CURRICULUM_PHASES)[number]

export function isPhase(value: unknown): value is Phase {
  return typeof value === 'string' && (CURRICULUM_PHASES as readonly string[]).includes(value)
}

/** The widest grade range a row may hold (the database checks 1–12); a level narrows it. */
export const MIN_GRADE = 1
export const MAX_GRADE = 12
