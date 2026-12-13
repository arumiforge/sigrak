import db from '@adonisjs/lucid/services/db'
import { levelReference } from '#levels/level_service'

/**
 * The level reference rows (`school_levels`, `curriculum_phases`, D-618)
 * as `levels.json` gives them. A test truncate empties every table, the
 * reference ones too; `tests/bootstrap.ts` puts the rows back before
 * each test.
 */
export function levelRows() {
  const { levels, phases } = levelReference()
  return {
    schoolLevels: levels.map((level) => ({
      code: level.code,
      first_grade: level.firstGrade,
      last_grade: level.lastGrade,
      final_grade: level.finalGrade,
      offered: level.offered,
      sort: level.sort,
    })),
    curriculumPhases: phases.map((phase) => ({
      code: phase.code,
      first_grade: phase.firstGrade,
      last_grade: phase.lastGrade,
    })),
  }
}

export async function restoreLevelRows() {
  const rows = levelRows()
  const owner = db.connection('owner')
  await owner.table('school_levels').insert(rows.schoolLevels).onConflict('code').ignore()
  await owner.table('curriculum_phases').insert(rows.curriculumPhases).onConflict('code').ignore()
}
