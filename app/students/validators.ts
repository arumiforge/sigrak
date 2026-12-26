import type { HttpRequest } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import {
  DELETE_REASONS,
  LEAVE_REASONS,
  MOVEMENT_KINDS,
  type MovementKind,
  type MovementReason,
} from '#models/student_movement'
import type { MovementInput } from './movements.js'

/**
 * Reads the bodies of the draft forms (RS-91 part c1). A value of the
 * wrong type or form counts as missing, and the draft services answer
 * that with their own text (`class_required`, `date_required`, …). Not a
 * VineJS validator: a failed one flashes the whole input to the session,
 * and the note is free text about a child.
 */

/** `?jenis=` values (D-149) and the kind of draft they start. */
const KIND_QUERY: Record<string, MovementKind> = {
  'masuk': 'enter',
  'keluar': 'leave',
  'pindah': 'move',
  'salah-input': 'wrong_input',
  'hapus': 'delete',
}

export function kindOfQuery(value: unknown): MovementKind | null {
  return typeof value === 'string' && Object.hasOwn(KIND_QUERY, value) ? KIND_QUERY[value] : null
}

/** The `?jenis=` value of a kind. */
export function queryOfKind(kind: MovementKind): string {
  return Object.keys(KIND_QUERY).find((key) => KIND_QUERY[key] === kind)!
}

const text = (value: unknown) => (typeof value === 'string' && value !== '' ? value : null)

function oneOf<T extends string>(list: readonly T[], value: unknown): T | null {
  return (list as readonly unknown[]).includes(value) ? (value as T) : null
}

function dateOf(value: unknown): DateTime | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = DateTime.fromISO(value)
  return date.isValid ? date : null
}

/** JSON sends a boolean, a plain form `true`, `1` or `on`. */
const flagOf = (value: unknown) =>
  value === true || value === 1 || value === 'true' || value === '1' || value === 'on'

export function movementKindOf(request: HttpRequest): MovementKind | null {
  return oneOf(MOVEMENT_KINDS, request.input('kind'))
}

export function movementInputOf(request: HttpRequest): MovementInput {
  return {
    class: text(request.input('class')),
    effectiveOn: dateOf(request.input('effectiveOn')),
    reason: oneOf<MovementReason>([...LEAVE_REASONS, ...DELETE_REASONS], request.input('reason')),
    note: text(request.input('note')),
    submit: flagOf(request.input('submit')),
  }
}

export function noteOf(request: HttpRequest): string | null {
  return text(request.input('note'))
}

/** The `revision` the page showed; 0, which no draft has, when it is missing or odd. */
export function revisionOf(request: HttpRequest): number {
  const value = request.input('revision')
  return /^[1-9]\d{0,8}$/.test(String(value)) && !Array.isArray(value) ? Number(value) : 0
}
