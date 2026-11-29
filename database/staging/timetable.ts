import { randomUUID } from 'node:crypto'
import { SchoolContext } from '#tenancy/school_context'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { generateDraft, type GeneratorInput } from '#timetable/draft_generator'
import { generatorInput } from '#timetable/drafts'
import { DEFAULT_FRAME, DEFAULT_PREFERENCES } from '#timetable/settings'
import { toClock } from '#timetable/time'
import { loadYearState } from '#timetable/year_state'
import { ClassSubjects, schoolPolicyInput } from '../../app/school_year/class_subjects.js'
import AcademicYear from '../../app/school_year/models/academic_year.js'
import {
  addCount,
  dice,
  insertCount,
  insertRows,
  type SeedContext,
  type SeededSchool,
} from './context.js'

/**
 * Timetables (RS-31, D-262): full schools get the default day frame and
 * a saved timetable made by the real generator (so the rows pass the
 * same rules as a draft the operator saves); some keep an unsaved
 * draft ready to compare; partial schools have a failed draft or
 * nothing yet. The year state is read the way the draft job reads it
 * (tenant transaction of the school); rows are written as the owner.
 */

/** Fewer tries than the job (40): the timetable only has to look real. */
const ATTEMPTS = 6

export async function seedTimetables(ctx: SeedContext) {
  const d = dice(ctx, 'timetable')
  const current = ctx.schoolYears.find((year) => year.current)!
  let slots = 0
  let saved = 0
  let ready = 0
  let failed = 0
  for (const school of ctx.schools) {
    if (school.currentClasses.length === 0) continue
    const yearId = school.yearIds.get(current.name)
    if (!yearId) continue
    const now = ctx.now.toJSDate()
    const creator = school.members.find((m) => m.role === 'operator')?.userId ?? null

    if (school.state === 'partial') {
      if (!d.chance(0.3)) continue
      await insertRows(ctx.owner, 'timetable_drafts', [
        {
          public_id: randomUUID(),
          school_id: school.id,
          academic_year_id: yearId,
          class_ids: school.currentClasses.map((c) => c.id),
          seed: d.int(1, 0x7ffffffe),
          status: 'failed',
          input: JSON.stringify({ frame: DEFAULT_FRAME, preferences: DEFAULT_PREFERENCES }),
          result: null,
          error: 'generator_failed',
          created_by_id: creator,
          created_at: now,
          updated_at: now,
        },
      ])
      failed++
      continue
    }
    if (school.state !== 'full') continue

    await ctx.owner.table('timetable_settings').insert({
      school_id: school.id,
      days: JSON.stringify(
        DEFAULT_FRAME.days.map((day) => ({
          weekday: day.weekday,
          starts_at: toClock(day.startsAt),
          lessons: day.lessons,
          opening: day.opening,
        }))
      ),
      breaks: JSON.stringify(
        DEFAULT_FRAME.breaks.map((row) => ({ after_lesson: row.afterLesson, minutes: row.minutes }))
      ),
      created_at: now,
      updated_at: now,
    })

    const seed = d.int(1, 0x7ffffffe)
    const input = await yearInput(school, yearId, seed)
    const result = generateDraft({ ...input, attempts: ATTEMPTS })
    const keepDraftOnly = d.chance(0.2)
    await insertRows(ctx.owner, 'timetable_drafts', [
      {
        public_id: randomUUID(),
        school_id: school.id,
        academic_year_id: yearId,
        class_ids: school.currentClasses.map((c) => c.id),
        seed,
        status: keepDraftOnly ? 'ready' : 'saved',
        input: JSON.stringify({ frame: DEFAULT_FRAME, preferences: DEFAULT_PREFERENCES }),
        result: JSON.stringify(result),
        error: null,
        created_by_id: creator,
        saved_at: keepDraftOnly ? null : now,
        created_at: now,
        updated_at: now,
      },
    ])
    if (keepDraftOnly) {
      ready++
      continue
    }
    const rows: Record<string, unknown>[] = []
    for (const classResult of result.classes) {
      const perDay = new Map<number, number>()
      // Numbered the way renumberDays does: start, end, then subject.
      const sorted = [...classResult.rows].sort(
        (a, b) =>
          a.weekday - b.weekday ||
          a.start - b.start ||
          a.end - b.end ||
          (a.subjectId ?? 0) - (b.subjectId ?? 0)
      )
      for (const row of sorted) {
        const period = (perDay.get(row.weekday) ?? 0) + 1
        perDay.set(row.weekday, period)
        rows.push({
          public_id: randomUUID(),
          school_id: school.id,
          class_id: classResult.classId,
          weekday: row.weekday,
          period_no: period,
          starts_at: toClock(row.start),
          ends_at: toClock(row.end),
          kind: row.kind,
          label: row.label,
          subject_id: row.subjectId,
          jp: row.jp,
          is_locked: row.kind === 'lesson' && d.chance(0.03),
          created_at: now,
          updated_at: now,
        })
      }
    }
    slots += await insertCount(ctx.owner, 'timetable_slots', rows)
    saved++
  }
  addCount(ctx, 'timetable settings', saved + ready)
  addCount(ctx, 'timetable slots', slots)
  addCount(ctx, 'timetable drafts (saved)', saved)
  addCount(ctx, 'timetable drafts (ready, not saved)', ready)
  addCount(ctx, 'timetable drafts (failed)', failed)
  ctx.log(`timetables ready (${slots} rows)`)
}

/** The generator input as the draft job builds it, read inside the school's tenant transaction. */
function yearInput(school: SeededSchool, yearId: number, seed: number): Promise<GeneratorInput> {
  return SchoolContext.runFor(school.id, () =>
    tenantTransaction(async () => {
      const year = await AcademicYear.findOrFail(yearId)
      const deps = {
        classSubjects: new ClassSubjects(),
        school: await schoolPolicyInput(school.id),
      }
      const state = await loadYearState(deps, year)
      return generatorInput(
        state,
        school.currentClasses.map((c) => c.id),
        { frame: DEFAULT_FRAME, preferences: DEFAULT_PREFERENCES },
        seed
      )
    })
  )
}
