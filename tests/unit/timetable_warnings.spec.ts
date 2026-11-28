import { test } from '@japa/runner'
import type AcademicYear from '../../app/school_year/models/academic_year.js'
import { seededRandom, type Random } from '../../app/timetable/random.js'
import type { ClassRules } from '../../app/timetable/rules.js'
import { classWarnings, yearWarningCounts } from '../../app/timetable/slots.js'
import type { ClassState, SlotRow, YearState } from '../../app/timetable/year_state.js'

/**
 * R2-13: the Jadwal overview counts every class's warnings from one run
 * of the rules over the year. For many random years the counts must
 * equal the per-class check the class page shows.
 */

const RELIGION_SUBJECTS = new Map([
  [11, 'islam'],
  [12, 'kristen'],
])

function randomYear(random: Random): YearState {
  const pick = (count: number) => Math.floor(random() * count)
  const classes = new Map<number, ClassState>()
  for (let id = 1; id <= 4; id++) {
    const rules: ClassRules = {
      id,
      name: `Kelas ${id}`,
      // Subjects 1–4 and the two religions; allocations of 2–5 JP.
      taken: new Map([1, 2, 3, 4, 11, 12].map((subject) => [subject, 2 + pick(4)])),
      // Three teachers shared by the four classes, so clashes happen.
      teacherOf: new Map([1, 2, 3, 4, 11, 12].map((subject) => [subject, 100 + pick(3)])),
    }
    classes.set(id, {
      model: { id, publicId: `kelas-${id}`, name: rules.name, grade: 1, homeroomTeacherId: null },
      rules,
      subjects: [],
    })
  }
  const slots: SlotRow[] = []
  for (let id = 1; id <= 40; id++) {
    const start = 7 * 60 + pick(8) * 35
    const jp = 1 + pick(2)
    const lesson = random() < 0.9
    slots.push({
      key: String(id),
      id,
      publicId: `baris-${id}`,
      classId: 1 + pick(4),
      weekday: 1 + pick(2),
      periodNo: id,
      start,
      end: start + jp * 35,
      kind: lesson ? 'lesson' : 'break',
      label: null,
      subjectId: lesson ? [1, 2, 3, 4, 11, 12][pick(6)] : null,
      jp: lesson ? jp : 0,
      isLocked: false,
    })
  }
  return {
    year: {} as AcademicYear,
    classes,
    slots,
    subjects: new Map(),
    teacherNames: new Map(),
    context: {
      classes: new Map([...classes].map(([id, state]) => [id, state.rules])),
      religionOf: new Map(
        [1, 2, 3, 4, 11, 12].map((id) => [id, RELIGION_SUBJECTS.get(id) ?? null])
      ),
    },
  }
}

test.group('Timetable | warning counts of the year', () => {
  test('one run over the year counts what the per-class check finds', ({ assert }) => {
    let withWarnings = 0
    for (let seed = 1; seed <= 300; seed++) {
      const state = randomYear(seededRandom(seed))
      const counts = yearWarningCounts(state)
      for (const id of state.classes.keys()) {
        const expected = classWarnings(state, id).length
        assert.equal(counts.get(id) ?? 0, expected, `seed ${seed}, class ${id}`)
        if (expected > 0) withWarnings++
      }
    }
    // The random years really have clashes and allocations to count.
    assert.isAbove(withWarnings, 300)
  })
})
