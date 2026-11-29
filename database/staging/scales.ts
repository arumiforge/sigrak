/**
 * How much the staging seeder makes (RS-31). `medium` is the default:
 * about what SIGRAK looks like after its first school year (see
 * docs/drafts/staging-data.md for the reasoning). `tiny` is for the
 * functional test; `large` is for load tests.
 */

export const SCALE_NAMES = ['tiny', 'small', 'medium', 'large'] as const
export type ScaleName = (typeof SCALE_NAMES)[number]

export interface Scale {
  name: ScaleName
  schools: number
  /** Share of MI among the schools. */
  miShare: number
  /** Rombel per grade: [min, max]. */
  classesPerGrade: [number, number]
  /** Extra Tim SIGRAK accounts besides the demo ones. */
  extraStaff: number
  /** Help requests over the last months. */
  helpRequests: number
  problems: number
  goodPractices: number
  /** Generations per teacher who has an AI key, over the last 60 days: [min, max]. */
  generationsPerTeacher: [number, number]
  /** Synthetic staff activity rows besides the ones the steps write. */
  activityLogs: number
}

export const SCALES: Record<ScaleName, Scale> = {
  tiny: {
    name: 'tiny',
    schools: 6,
    miShare: 0.34,
    classesPerGrade: [1, 1],
    extraStaff: 2,
    helpRequests: 12,
    problems: 8,
    goodPractices: 4,
    generationsPerTeacher: [1, 2],
    activityLogs: 20,
  },
  small: {
    name: 'small',
    schools: 15,
    miShare: 0.25,
    classesPerGrade: [1, 2],
    extraStaff: 6,
    helpRequests: 45,
    problems: 15,
    goodPractices: 8,
    generationsPerTeacher: [2, 6],
    activityLogs: 120,
  },
  medium: {
    name: 'medium',
    schools: 60,
    miShare: 0.25,
    classesPerGrade: [1, 3],
    extraStaff: 20,
    helpRequests: 220,
    problems: 45,
    goodPractices: 24,
    generationsPerTeacher: [3, 12],
    activityLogs: 600,
  },
  large: {
    name: 'large',
    schools: 400,
    miShare: 0.25,
    classesPerGrade: [1, 4],
    extraStaff: 40,
    helpRequests: 1500,
    problems: 120,
    goodPractices: 60,
    generationsPerTeacher: [3, 15],
    activityLogs: 4000,
  },
}

export function isScaleName(value: string): value is ScaleName {
  return (SCALE_NAMES as readonly string[]).includes(value)
}
