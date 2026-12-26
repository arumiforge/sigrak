import { createHash } from 'node:crypto'
import type { Phase, SchoolLevel } from '#levels/school_levels'
import { canonicalJson, type Json } from '../import/context.js'
import type { DataReviewKind } from '../models/data_review_unit.js'

export type PartKind =
  | 'subject'
  | 'cp_entry'
  | 'cp_element'
  | 'cp_phase'
  | 'cp_outcome'
  | 'topic'
  | 'allocation'
  | 'official_jp'
  | 'item'
  | 'value'

/** A topic, CP element, JP row or list item inside a portion; remarks point to its key (§2). */
export interface Part {
  /** Unique within the portion, at most 200 characters. */
  key: string
  /** At most 200 characters. */
  label: string
  kind: PartKind
  content: unknown
  /** Curriculum parts only: the version the part comes from. */
  versionCode?: string
  grade?: number
  semester?: number
}

/** The remark target for "Seluruh bagian" (§10.3). */
export const WHOLE_PORTION = '*'

/** Pemilik's sign-off as a file gives it (§4.3). */
export interface FileApproval {
  /** `reviewed_on`, as `YYYY-MM-DD`. */
  date: string
}

interface PortionBase {
  key: string
  title: string
  fingerprint: string
  parts: Part[]
  approval: FileApproval | null
  /** A review block names Tim Validasi SIGRAK: reported, never recorded (§4.3). */
  namesValidator: boolean
  /** The files the contents come from, as `DataFile.path`. */
  sources: string[]
  /** Levels that borrow the portion, without its own level. */
  usedByLevels: SchoolLevel[]
  /** Component versions; empty for file portions. */
  versionCodes: string[]
}

export interface CurriculumPortion extends PortionBase {
  kind: 'curriculum'
  versionCode: string
  subjectCode: string
  phase: Phase
  level: SchoolLevel
}

export interface FilePortion extends PortionBase {
  kind: Exclude<DataReviewKind, 'curriculum'>
  sourcePath: string
}

export type Portion = CurriculumPortion | FilePortion

export const curriculumKey = (versionCode: string, subjectCode: string, phase: Phase) =>
  `curriculum:${versionCode}:${subjectCode}:${phase}`

export const fileKey = (path: string) => `file:${path}`

/** SHA-256 of the canonical JSON, so key order and formatting never matter (§4.1). */
export function fingerprint(content: unknown) {
  return createHash('sha256').update(canonicalJson(content)).digest('hex')
}

/**
 * File-level keys that describe the review and not the data, also under
 * `meta` (§4.1). Every other key counts as content. `verified*` is
 * matched as a prefix.
 */
export const reviewKeys = ['status', 'review', 'verify_by', 'task', 'verification'] as const
export const reviewKeyPrefix = 'verified'
/** The subject-level block of the topic files that describes the review. */
export const subjectReviewKey = 'curation'

export function withoutReviewKeys(value: Json): Json {
  return Object.fromEntries(
    Object.entries(value).filter(
      ([key]) =>
        !(reviewKeys as readonly string[]).includes(key) && !key.startsWith(reviewKeyPrefix)
    )
  )
}

export const isJson = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** The entries of a list that are objects; anything else gives an empty list. */
export const rowsOf = (value: unknown): Json[] => (Array.isArray(value) ? value.filter(isJson) : [])

export const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null

/**
 * Cuts text to a column length, counted in UTF-8 bytes: that fits
 * varchar in a UTF8 database (which counts characters) and in an
 * SQL_ASCII one such as the cloud test cluster (which counts bytes).
 */
export function shorten(text: string, max = 200) {
  if (Buffer.byteLength(text) <= max) return text
  let out = ''
  let size = Buffer.byteLength('…')
  for (const character of text) {
    size += Buffer.byteLength(character)
    if (size > max) break
    out += character
  }
  return `${out}…`
}

/** Collects parts and keeps their keys unique and within the column length. */
export class PartList {
  readonly parts: Part[] = []
  #keys = new Set<string>()

  add(part: Part) {
    const base = shorten(part.key, 190)
    let key = base
    for (let number = 2; this.#keys.has(key); number++) key = `${base}#${number}`
    this.#keys.add(key)
    this.parts.push({ ...part, key, label: shorten(part.label) })
  }
}

const OWNER = 'Pemilik SIGRAK'
const VALIDATOR = 'Tim Validasi SIGRAK'

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/**
 * Reads a `review` or `curation` block (§4.3): an approval needs the
 * approved status, exactly Pemilik SIGRAK as reviewer, and a real date.
 */
export function readApproval(block: unknown): {
  approval: FileApproval | null
  namesValidator: boolean
} {
  if (!isJson(block)) return { approval: null, namesValidator: false }
  const reviewer = textOf(block.reviewer ?? block.reviewed_by)
  const approved = block.status === 'approved' || block.status === 'curated'
  return {
    approval:
      approved && reviewer === OWNER && isCalendarDate(block.reviewed_on)
        ? { date: block.reviewed_on }
        : null,
    namesValidator: reviewer === VALIDATOR,
  }
}
