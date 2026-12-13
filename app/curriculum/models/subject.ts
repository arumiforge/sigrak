import { SubjectSchema } from '#database/schema'
import { column } from '@adonisjs/lucid/orm'
import type { DefaultTeacher, Religion, SubjectKind } from '../types.js'
import type { SchoolLevel } from '../../levels/school_levels.js'

/**
 * A subject's status by school year where a regulation phases it in
 * (`subjects.json` `transition`, D-410).
 */
export interface SubjectTransition {
  levels: string[]
  grades: number[]
  periods: {
    until_school_year?: string
    from_school_year?: string
    status: 'elective' | 'compulsory'
    condition?: string
  }[]
  [key: string]: unknown
}

export interface SubjectDelivery {
  options: ('subject' | 'cocurricular')[]
  chosen_by: string
  source?: string
}

/**
 * Global subject catalogue (D-227, D-452).
 */
export default class Subject extends SubjectSchema {
  declare kind: SubjectKind
  declare defaultTeacher: DefaultTeacher
  declare religion: Religion | null
  declare levels: SchoolLevel[]

  @column()
  declare aliases: string[]

  @column()
  declare transition: SubjectTransition | null

  @column()
  declare offeredGrades: number[] | null

  @column()
  declare delivery: SubjectDelivery | null
}
