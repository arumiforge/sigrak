import { levelFacts, phaseOfGrade } from '#levels/level_service'
import { CURRICULUM_PHASES, type Phase, type SchoolLevel } from '#levels/school_levels'
import { SubjectLookup, type Json, type SubjectRef } from '../import/context.js'
import type { LevelProfile } from '../policy/level_profiles.js'
import { kindOfFile } from './file_portions.js'
import { DataReviewFilesError, type DataFile } from './files.js'
import {
  PartList,
  curriculumKey,
  fingerprint,
  isJson,
  readApproval,
  rowsOf,
  shorten,
  subjectReviewKey,
  textOf,
  type CurriculumPortion,
  withoutReviewKeys,
  type Part,
} from './portion.js'

/**
 * The curriculum portions (§3.1): one subject in one phase of one
 * SIGRAK version, with everything a teacher of it gets: CP, topics,
 * SIGRAK allocations, and the official JP of every level that uses it.
 */

/** Printed JP rows that stand for several subjects (Permendikdasmen 13/2025 Tabel 6–7, KMA 1503/2025). */
const sharedRows: Record<string, string[]> = { seni_budaya_prakarya: ['SB', 'PKY'] }

/** One official JP row of one grade. */
interface JpRow {
  file: DataFile
  versionCode: string
  key: string
  grade: number
  content: Json
}

/** The CP of one subject key in one phase. */
interface CpBlock {
  file: DataFile
  versionCode: string
  subjectCode: string
  phase: Phase
  parts: Part[]
}

/** One subject of a topic file, with what the file says about its CP. */
interface TopicSubject {
  file: DataFile
  versionCode: string
  subject: Json
  cpVersion: string | null
}

/** A SIGRAK version and the levels whose profiles list it. */
interface VersionUse {
  home: SchoolLevel
  borrowers: SchoolLevel[]
}

const isPhase = (value: unknown): value is Phase =>
  (CURRICULUM_PHASES as readonly unknown[]).includes(value)

export function subjectLookup(files: DataFile[]) {
  const file = files.find(({ path }) => path === 'curriculum/subjects.json')
  if (!file) throw new DataReviewFilesError('curriculum/subjects.json: file not found')
  return new SubjectLookup(
    rowsOf(file.data.subjects).map((row, index) => ({
      id: index + 1,
      code: String(row.code),
      name: String(row.name),
      kind: String(row.kind),
      religion: textOf(row.religion),
      levels: (row.levels ?? []) as string[],
      aliases: (row.aliases ?? []) as string[],
    }))
  )
}

function cpBlocks(files: DataFile[], subjects: SubjectLookup, uncovered: Set<string>): CpBlock[] {
  const blocks: CpBlock[] = []
  for (const file of files) {
    uncoveredFields(file, coveredKeys.cp, uncovered)
    const versionCode = String(file.data.version_code)
    const entries = [...rowsOf(file.data.subjects), ...rowsOf(file.data.religions)]
    for (const entry of entries) {
      const name = String(entry.subject_code ?? entry.key)
      const subject = Array.isArray(file.data.religions)
        ? subjects.all.find((row) => row.religion === entry.key)
        : subjects.find(name)
      if (!subject) {
        uncovered.add(`${file.path}: CP of unknown subject "${name}"`)
        continue
      }
      const prefix = `cp:${versionCode}:${String(entry.cp_key ?? subject.code)}`
      const title = String(entry.subject_name ?? entry.name ?? subject.name)
      // Branches, notes, pages and any field added later belong to every phase of the entry.
      const { elements, phases: phaseBlocks, ...facts } = entry
      for (const phaseBlock of rowsOf(phaseBlocks)) {
        const phase = phaseBlock.phase
        if (!isPhase(phase)) {
          uncovered.add(`${file.path}: CP of ${subject.code} in unknown phase "${String(phase)}"`)
          continue
        }
        const parts: Part[] = [
          {
            key: `${prefix}:entry`,
            label: `Keterangan CP ${title}`,
            kind: 'cp_entry',
            content: facts,
            versionCode,
          },
        ]
        for (const [index, element] of rowsOf(elements).entries()) {
          const { phases, ...definition } = element
          if (Array.isArray(phases) && !phases.includes(phase)) continue
          parts.push({
            key: `${prefix}:element:${textOf(element.code) ?? index + 1}`,
            label: textOf(element.name) ?? `${subject.code} ${index + 1}`,
            kind: 'cp_element',
            content: definition,
            versionCode,
          })
        }
        const { outcomes, ...lead } = phaseBlock
        parts.push({
          key: `${prefix}:phase`,
          label: `CP ${title}, Fase ${phase}`,
          kind: 'cp_phase',
          content: lead,
          versionCode,
        })
        for (const [index, outcome] of rowsOf(outcomes).entries()) {
          parts.push({
            key: `${prefix}:outcome:${textOf(outcome.code) ?? index + 1}`,
            label:
              [textOf(outcome.element), textOf(outcome.sub_element)].filter(Boolean).join(', ') ||
              `CP ${index + 1}`,
            kind: 'cp_outcome',
            content: outcome,
            versionCode,
          })
        }
        blocks.push({ file, versionCode, subjectCode: subject.code, phase, parts })
      }
    }
  }
  return blocks
}

/**
 * What a curriculum file says about itself: which data it holds, where
 * it comes from and how it was made. Nobody needs to approve these.
 */
const metadataKeys = [
  'dataset',
  'version_code',
  'part',
  'source',
  'authoring',
  'extraction',
  'transcription',
  'schema_changes',
]

/** Per kind of file, the keys whose content the portions carry (§3.1). */
const coveredKeys = {
  cp: ['subjects', 'religions'],
  topics: ['subjects'],
  allocation: ['level', 'phases', 'grades', 'notes'],
}

/**
 * The other file-level fields (conventions, scope, decisions, totals,
 * rules) of a file without a portion of its own: nobody reviews them
 * (§3.2). One line per file.
 */
function uncoveredFields(file: DataFile, covered: readonly string[], uncovered: Set<string>) {
  if (kindOfFile(file.path) !== null) return
  const keys = Object.keys(withoutReviewKeys(file.data)).filter(
    (key) => !metadataKeys.includes(key) && !covered.includes(key)
  )
  if (keys.length > 0) uncovered.add(`${file.path}: ${keys.sort().join(', ')}`)
}

/** What a table of an allocation file says that its JP rows already carry. */
const allocationTableFacts = [
  'grade',
  'grades',
  'phase',
  'source',
  'subjects',
  'weeks_per_year',
  'jp_minutes',
  'muatan_lokal',
]

/** The rest of an allocation file: totals per table and notes no JP row points to. */
function uncoveredAllocation(file: DataFile, tables: Json[], uncovered: Set<string>) {
  const { notes } = file.data
  uncoveredFields(file, coveredKeys.allocation, uncovered)
  for (const key of tables.flatMap((table) => Object.keys(table))) {
    if (!allocationTableFacts.includes(key)) uncovered.add(`${file.path}: grades, ${key}`)
  }
  const used = new Set(tables.flatMap(({ subjects }) => rowsOf(subjects).map(({ note }) => note)))
  for (const key of Object.keys(isJson(notes) ? notes : {})) {
    if (!used.has(key)) uncovered.add(`${file.path}: notes, ${key}`)
  }
}

function jpRows(files: DataFile[], uncovered: Set<string>): JpRow[] {
  const rows: JpRow[] = []
  for (const file of files) {
    const versionCode = String(file.data.version_code)
    const allocation = Object.entries(file.data).find(([key]) => key.startsWith('jp_allocation'))
    const fromStructure = isJson(allocation?.[1])
    const tables = rowsOf(
      fromStructure ? (allocation![1] as Json).tables : (file.data.grades as unknown)
    )
    const notes = isJson(file.data.notes) ? file.data.notes : {}
    if (!fromStructure) uncoveredAllocation(file, tables, uncovered)
    for (const table of tables) {
      const footnotes = isJson(table.footnotes) ? table.footnotes : {}
      for (const grade of (table.grades ?? []) as number[]) {
        // A structure file has its own portion with muatan lokal; an allocation file has not (§3.2).
        if (!fromStructure && table.muatan_lokal) {
          uncovered.add(`${file.path}: muatan lokal, grade ${grade}`)
        }
        for (const row of rowsOf(table.subjects)) {
          const key = String(row.key)
          if (fromStructure && key === 'muatan_lokal') continue
          const rule =
            (typeof row.footnote === 'string' && footnotes[row.footnote]) ||
            (typeof row.note === 'string' && notes[row.note]) ||
            null
          rows.push({
            file,
            versionCode,
            key,
            grade,
            content: {
              ...row,
              grade,
              weeks_per_year: table.weeks_per_year,
              jp_minutes: table.jp_minutes,
              ...(rule ? { rule } : {}),
            },
          })
        }
      }
    }
  }
  return rows
}

function topicSubjects(
  files: DataFile[],
  subjects: SubjectLookup,
  uncovered: Set<string>
): TopicSubject[] {
  return files.flatMap((file) => {
    uncoveredFields(file, coveredKeys.topics, uncovered)
    const source = isJson(file.data.source) ? file.data.source : {}
    return rowsOf(file.data.subjects).map((subject) => {
      const code = String(subject.code)
      if (!subjects.find(code)) {
        throw new DataReviewFilesError(`${file.path}: unknown subject "${code}"`)
      }
      return {
        file,
        versionCode: String(file.data.version_code),
        subject,
        cpVersion: textOf(subject.cp_version_code) ?? textOf(source.cp_version),
      }
    })
  })
}

/** Which levels use which topic version, and the official JP sets of each (Profil Jenjang). */
function readProfiles(profiles: Map<string, LevelProfile>) {
  const uses = new Map<string, { home: SchoolLevel | null; borrowers: Set<SchoolLevel> }>()
  /** `<level>|<topic version>` → structure versions listed beside it. */
  const structures = new Map<string, Set<string>>()
  for (const [name, profile] of profiles) {
    const level = name as SchoolLevel
    for (const version of profile.versions) {
      const sets = version.rule_sets as Record<string, { code: string }[] | undefined>
      for (const entry of version.rule_sets.tp_atp_defaults ?? []) {
        const use = uses.get(entry.code) ?? { home: null, borrowers: new Set<SchoolLevel>() }
        if (entry.borrowed_from) use.borrowers.add(level)
        else use.home = level
        uses.set(entry.code, use)
        const key = `${level}|${entry.code}`
        const codes = structures.get(key) ?? new Set<string>()
        for (const structure of sets.structure_jp ?? []) codes.add(structure.code)
        structures.set(key, codes)
      }
    }
  }
  return { uses, structures }
}

function topicParts(entry: TopicSubject, phase: Phase): Part[] {
  const { topics, allocations, ...facts } = entry.subject
  delete facts[subjectReviewKey]
  const versionCode = entry.versionCode
  const parts: Part[] = [
    {
      key: `subject:${String(entry.subject.code)}`,
      label: String(entry.subject.name ?? entry.subject.code),
      kind: 'subject',
      content: facts,
      versionCode,
    },
  ]
  const number = (value: unknown) => (typeof value === 'number' ? value : 0)
  const inPhase = (rows: unknown) => rowsOf(rows).filter((row) => row.phase === phase)
  for (const topic of inPhase(topics).sort(
    (a, b) =>
      number(a.grade) - number(b.grade) ||
      number(a.semester) - number(b.semester) ||
      number(a.order_in_semester) - number(b.order_in_semester) ||
      (String(a.code) < String(b.code) ? -1 : 1)
  )) {
    parts.push({
      key: `topic:${String(topic.code)}`,
      label: textOf(topic.title) ?? String(topic.code),
      kind: 'topic',
      content: topic,
      versionCode,
      grade: number(topic.grade),
      semester: number(topic.semester),
    })
  }
  for (const row of inPhase(allocations)) {
    const branch = textOf(row.art_branch)
    parts.push({
      key: `allocation:${String(row.grade)}${branch ? `:${branch}` : ''}`,
      label: `Alokasi SIGRAK kelas ${String(row.grade)}${branch ? `, ${branch}` : ''}`,
      kind: 'allocation',
      content: row,
      versionCode,
      grade: number(row.grade),
    })
  }
  return parts
}

export function curriculumPortions(
  files: DataFile[],
  profiles: Map<string, LevelProfile>
): { portions: CurriculumPortion[]; uncovered: string[] } {
  const uncovered = new Set<string>()
  const subjects = subjectLookup(files)
  const byDataset = (test: RegExp) =>
    files.filter(({ data }) => typeof data.dataset === 'string' && test.test(data.dataset))
  const cp = cpBlocks(byDataset(/^cp_/), subjects, uncovered)
  const official = jpRows(byDataset(/^curriculum_structure_|_allocation$/), uncovered)
  const topics = topicSubjects(byDataset(/^sigrak_curriculum_topics$/), subjects, uncovered)
  const { uses, structures } = readProfiles(profiles)

  /** The versions a level uses, its own first, with the subjects each one holds. */
  const subjectsIn = new Map<string, Set<string>>()
  for (const { versionCode, subject } of topics) {
    if (!subjectsIn.has(versionCode)) subjectsIn.set(versionCode, new Set())
    subjectsIn.get(versionCode)!.add(String(subject.code))
  }

  interface Draft {
    versionCode: string
    use: VersionUse
    subject: SubjectRef
    phase: Phase
    jp: { level: SchoolLevel; row: JpRow }[]
  }
  const drafts = new Map<string, Draft>()
  const draftOf = (versionCode: string, subject: SubjectRef, phase: Phase): Draft | null => {
    const known = uses.get(versionCode)
    if (!known?.home) return null
    const key = curriculumKey(versionCode, subject.code, phase)
    const draft = drafts.get(key) ?? {
      versionCode,
      use: { home: known.home, borrowers: [...known.borrowers] },
      subject,
      phase,
      jp: [],
    }
    drafts.set(key, draft)
    return draft
  }

  for (const { file, versionCode, subject } of topics) {
    const rows = [...rowsOf(subject.topics), ...rowsOf(subject.allocations)]
    for (const phase of new Set(rows.map((row) => row.phase))) {
      if (!isPhase(phase) || !draftOf(versionCode, subjects.get(String(subject.code), ''), phase)) {
        uncovered.add(
          `${file.path}: ${String(subject.code)} Fase ${String(phase)} (${versionCode} has no level profile of its own)`
        )
      }
    }
  }

  // Official JP: to every version a level uses that holds the subject;
  // a subject without topics goes to the level's own version (§3.1).
  for (const row of official) {
    const phase = phaseOfGrade(row.grade)
    let used = false
    for (const [use, codes] of structures) {
      if (!codes.has(row.versionCode)) continue
      const [level, versionCode] = use.split('|') as [SchoolLevel, string]
      const targets =
        row.key === 'pendidikan_agama'
          ? subjects.all.filter(({ religion }) => religion !== null)
          : (sharedRows[row.key] ?? [row.key]).map((key) => subjects.find(key))
      for (const subject of targets) {
        if (!subject || !phase || !subject.levels.includes(level)) continue
        const holds = subjectsIn.get(versionCode)?.has(subject.code) ?? false
        const elsewhere = [...subjectsIn].some(
          ([code, held]) => structures.has(`${level}|${code}`) && held.has(subject.code)
        )
        if (!holds && (elsewhere || uses.get(versionCode)?.home !== level)) continue
        const draft = draftOf(versionCode, subject, phase)
        if (!draft) continue
        draft.jp.push({ level, row })
        used = true
      }
    }
    if (!used) uncovered.add(`${row.file.path}: JP of ${row.key}, grade ${row.grade}`)
  }

  const usedCp = new Set<CpBlock>()
  const portions = [...drafts].map(([key, draft]): CurriculumPortion => {
    const { versionCode, subject, phase, use } = draft
    const entries = topics.filter(
      (entry) => entry.versionCode === versionCode && entry.subject.code === subject.code
    )
    const list = new PartList()
    const sources = new Set<string>()
    const versionCodes = new Set([versionCode])

    for (const cpVersion of new Set(entries.map((entry) => entry.cpVersion))) {
      const blocks = cp.filter(
        (block) =>
          block.versionCode === cpVersion &&
          block.subjectCode === subject.code &&
          block.phase === phase
      )
      for (const block of blocks) {
        usedCp.add(block)
        sources.add(block.file.path)
        versionCodes.add(block.versionCode)
        for (const part of block.parts) list.add(part)
      }
    }
    for (const entry of entries) {
      sources.add(entry.file.path)
      for (const part of topicParts(entry, phase)) list.add(part)
    }
    const jp = [...draft.jp].sort(
      (a, b) =>
        Number(b.level === use.home) - Number(a.level === use.home) ||
        (a.level < b.level ? -1 : a.level > b.level ? 1 : 0) ||
        a.row.grade - b.row.grade
    )
    for (const { level, row } of jp) {
      sources.add(row.file.path)
      versionCodes.add(row.versionCode)
      list.add({
        key: `jp:${level}:${row.versionCode}:${row.grade}`,
        label: `JP resmi ${levelFacts(level).label} kelas ${row.grade}`,
        kind: 'official_jp',
        content: row.content,
        versionCode: row.versionCode,
        grade: row.grade,
      })
    }

    // A subject split over several files is approved when every file says so, on the last date.
    const blocks = entries.map((entry) => readApproval(entry.subject[subjectReviewKey]))
    const dates = blocks.flatMap(({ approval }) => (approval ? [approval.date] : []))
    return {
      key,
      kind: 'curriculum',
      versionCode,
      subjectCode: subject.code,
      phase,
      level: use.home,
      usedByLevels: use.borrowers.filter((level) => subject.levels.includes(level)).sort(),
      versionCodes: [...versionCodes].sort(),
      title: shorten(`${subject.name}, ${levelFacts(use.home).label} Fase ${phase}`),
      fingerprint: fingerprint(list.parts.map((part) => [part.key, part.content])),
      parts: list.parts,
      approval:
        blocks.length > 0 && dates.length === blocks.length ? { date: dates.sort().at(-1)! } : null,
      namesValidator: blocks.some(({ namesValidator }) => namesValidator),
      sources: [...sources].sort(),
    }
  })

  for (const block of cp) {
    if (!usedCp.has(block)) {
      uncovered.add(`${block.file.path}: CP of ${block.subjectCode}, Fase ${block.phase}`)
    }
  }
  return { portions, uncovered: [...uncovered].sort() }
}
