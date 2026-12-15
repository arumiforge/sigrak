import type { HttpContext } from '@adonisjs/core/http'
import { requireRole } from '#accounts/http'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { currentYear, yearsOfSchool } from '../../school_year/academic_years.js'
import { ClassSubjects, levelTermsOf, schoolPolicyInput } from '../../school_year/class_subjects.js'
import { timetableFormDefaults } from '../defaults.js'
import { classRows } from '../presenters.js'
import { loadYearState } from '../year_state.js'
import { teacherOfRow } from '../rules.js'
import { toClock } from '../time.js'

/**
 * Kelas Saya > Jadwal (teacher, D-247, D-249): the teacher's own lessons
 * in the current year with the total JP, and the full timetable of each
 * class they are guru kelas / wali kelas of (D-383).
 */
export default class MyTimetableController {
  async show(ctx: HttpContext) {
    const membership = requireRole(ctx, 'teacher')
    const deps = {
      classSubjects: new ClassSubjects(),
      school: await schoolPolicyInput(membership.schoolId),
    }
    const props = await tenantTransaction(async () => {
      // Weekdays shown (`timetable.weekdays`, RS-73).
      const { weekdays } = await timetableFormDefaults()
      const year = currentYear(await yearsOfSchool())
      if (!year) {
        return { year: null, lessons: [], totalJp: 0, homerooms: [], levelTerms: null, weekdays }
      }
      const state = await loadYearState(deps, year)
      const lessons = state.slots
        .filter(
          (slot) =>
            slot.kind === 'lesson' && teacherOfRow(slot, state.context) === membership.userId
        )
        .sort((a, b) => a.weekday - b.weekday || a.start - b.start)
        .map((slot) => ({
          weekday: slot.weekday,
          startsAt: toClock(slot.start),
          endsAt: toClock(slot.end),
          className: state.classes.get(slot.classId)?.model.name ?? '',
          subjectName: state.subjects.get(slot.subjectId!)?.name ?? '',
          jp: slot.jp,
        }))
      const homerooms = [...state.classes.values()]
        .filter((row) => row.model.homeroomTeacherId === membership.userId)
        .map((row) => ({
          name: row.model.name,
          rows: classRows(state, row.model.id).map(({ publicId: _id, ...rest }) => rest),
        }))
      const policy = await deps.classSubjects.policy(deps.school, year.name)
      return {
        year: { name: year.name },
        lessons,
        totalJp: lessons.reduce((sum, row) => sum + row.jp, 0),
        homerooms,
        levelTerms: await levelTermsOf(policy, membership.schoolId, { preview: true }),
        weekdays,
      }
    })
    return ctx.inertia.render('timetable/mine', props)
  }
}
