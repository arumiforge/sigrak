import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'
import {
  CURRICULUM_PHASES,
  MAX_GRADE,
  MIN_GRADE,
  SCHOOL_LEVELS,
  isPhase,
  isSchoolLevel,
  type Phase,
  type SchoolLevel,
} from './school_levels.js'

/**
 * Level facts from `docs/data/profiles/levels.json` (D-618): grade
 * range, final grade, phases and whether a school can choose the level
 * today. Read once and kept in the process; every grade list,
 * promotion, graduation, intake and phase lookup goes through here
 * instead of `1–6`, `grade < 6` or `A/B/C`.
 */

export interface LevelFacts {
  code: SchoolLevel
  label: string
  ministry: string
  firstGrade: number
  lastGrade: number
  finalGrade: number
  phases: Phase[]
  offered: boolean
  sort: number
}

export interface PhaseFacts {
  code: Phase
  firstGrade: number
  lastGrade: number
}

export interface LevelReference {
  levels: LevelFacts[]
  phases: PhaseFacts[]
}

export class LevelDataError extends Error {}

export const levelsFile = () => app.makePath('docs/data/profiles/levels.json')

function readGrade(value: unknown, where: string): number {
  if (!Number.isInteger(value) || (value as number) < MIN_GRADE || (value as number) > MAX_GRADE) {
    throw new LevelDataError(`levels.json ${where}: expected a grade ${MIN_GRADE}–${MAX_GRADE}`)
  }
  return value as number
}

/** Parses and checks the file's content (strict: unknown codes and broken ranges fail). */
export function parseLevelReference(data: unknown): LevelReference {
  const root = data as { dataset?: unknown; levels?: unknown; phases?: unknown }
  if (!root || root.dataset !== 'school_levels') {
    throw new LevelDataError('levels.json: dataset must be "school_levels"')
  }
  if (!Array.isArray(root.phases) || !Array.isArray(root.levels)) {
    throw new LevelDataError('levels.json: "phases" and "levels" must be lists')
  }
  const phases = root.phases.map((row: Record<string, unknown>, index): PhaseFacts => {
    const where = `phases[${index}]`
    if (!isPhase(row.code)) throw new LevelDataError(`levels.json ${where}: unknown phase code`)
    const first = readGrade(row.first_grade, `${where}.first_grade`)
    const last = readGrade(row.last_grade, `${where}.last_grade`)
    if (last < first) throw new LevelDataError(`levels.json ${where}: grades reversed`)
    return { code: row.code, firstGrade: first, lastGrade: last }
  })
  const levels = root.levels.map((row: Record<string, unknown>, index): LevelFacts => {
    const where = `levels[${index}]`
    if (!isSchoolLevel(row.code)) throw new LevelDataError(`levels.json ${where}: unknown level`)
    const grades = (row.grades ?? {}) as Record<string, unknown>
    const first = readGrade(grades.first, `${where}.grades.first`)
    const last = readGrade(grades.last, `${where}.grades.last`)
    const final = readGrade(row.final_grade, `${where}.final_grade`)
    if (last < first || final < first || final > last) {
      throw new LevelDataError(`levels.json ${where}: grades or final grade out of range`)
    }
    const levelPhases = Array.isArray(row.phases) ? row.phases : []
    for (const phase of levelPhases) {
      if (!phases.some((known) => known.code === phase)) {
        throw new LevelDataError(`levels.json ${where}.phases: unknown phase "${String(phase)}"`)
      }
    }
    if (typeof row.label !== 'string' || typeof row.ministry !== 'string') {
      throw new LevelDataError(`levels.json ${where}: "label" and "ministry" are required`)
    }
    if (typeof row.offered !== 'boolean' || !Number.isInteger(row.sort)) {
      throw new LevelDataError(`levels.json ${where}: "offered" and "sort" are required`)
    }
    return {
      code: row.code,
      label: row.label,
      ministry: row.ministry,
      firstGrade: first,
      lastGrade: last,
      finalGrade: final,
      phases: levelPhases as Phase[],
      offered: row.offered,
      sort: row.sort as number,
    }
  })
  for (const code of SCHOOL_LEVELS) {
    if (levels.filter((level) => level.code === code).length !== 1) {
      throw new LevelDataError(`levels.json: level "${code}" must be listed once`)
    }
  }
  for (const code of CURRICULUM_PHASES) {
    if (phases.filter((phase) => phase.code === code).length !== 1) {
      throw new LevelDataError(`levels.json: phase "${code}" must be listed once`)
    }
  }
  levels.sort((a, b) => a.sort - b.sort)
  return { levels, phases }
}

let cached: LevelReference | null = null

/** The level reference, read from `levels.json` on first use. */
export function levelReference(): LevelReference {
  if (!cached) cached = parseLevelReference(JSON.parse(readFileSync(levelsFile(), 'utf8')))
  return cached
}

export function levelFacts(level: SchoolLevel): LevelFacts {
  const facts = levelReference().levels.find((row) => row.code === level)
  if (!facts) throw new LevelDataError(`Unknown school level "${level}"`)
  return facts
}

/** Levels a school can choose today (`offered`), in list order. */
export function offeredLevels(): SchoolLevel[] {
  return levelReference()
    .levels.filter((level) => level.offered)
    .map((level) => level.code)
}

/** The grades of a level, first to last. */
export function gradesOf(level: SchoolLevel): number[] {
  const { firstGrade: first, lastGrade: last } = levelFacts(level)
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

/** The intake grade of a level (new pupils start here). */
export function firstGrade(level: SchoolLevel): number {
  return levelFacts(level).firstGrade
}

/** The grade that graduates at the end of the school year. */
export function finalGrade(level: SchoolLevel): number {
  return levelFacts(level).finalGrade
}

export function isGradeOf(level: SchoolLevel, value: number): boolean {
  const facts = levelFacts(level)
  return Number.isInteger(value) && value >= facts.firstGrade && value <= facts.lastGrade
}

/** The phases of a level, in grade order. */
export function phasesOf(level: SchoolLevel): Phase[] {
  return [...levelFacts(level).phases]
}

export function phaseFacts(phase: Phase): PhaseFacts {
  const facts = levelReference().phases.find((row) => row.code === phase)
  if (!facts) throw new LevelDataError(`Unknown phase "${phase}"`)
  return facts
}

/** The grades of a phase, first to last. */
export function gradesOfPhase(phase: Phase): number[] {
  const { firstGrade: first, lastGrade: last } = phaseFacts(phase)
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

/**
 * The phase of a grade. Phases do not overlap across levels, so the
 * level is optional; given, the phase must also belong to the level.
 */
export function phaseOfGrade(value: number, level?: SchoolLevel): Phase | undefined {
  const phase = levelReference().phases.find(
    (row) => value >= row.firstGrade && value <= row.lastGrade
  )?.code
  if (phase && level && !levelFacts(level).phases.includes(phase)) return undefined
  return phase
}
