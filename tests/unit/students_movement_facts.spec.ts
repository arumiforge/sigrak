import { test } from '@japa/runner'

type Leaving = { kind: string; status: string; fromClass: string | null; planned: object | null }

/** inertia/ is its own TypeScript project; load the module at run time (as shell_navigation.spec.ts). */
const modulePath = '../../inertia/components/students/movement_facts.ts'
const facts = (await import(modulePath)) as {
  leavesNoClass: (movement: Pick<Leaving, 'kind' | 'fromClass'>) => boolean
  startedSince: (movement: Leaving) => boolean
  leavesClassOfRollDate: (
    day: string | null,
    rollDate: string | null,
    year: { startsOn: string; endsOn: string } | undefined
  ) => boolean
}

const PLANNED = { className: '4B', startsOn: '2027-01-04' }

test.group('Students | what a draft page works out', () => {
  test('a leaving without a class was made before the first day', ({ assert }) => {
    assert.isTrue(facts.leavesNoClass({ kind: 'leave', fromClass: null }))
    assert.isFalse(facts.leavesNoClass({ kind: 'leave', fromClass: '4A' }))
    assert.isFalse(facts.leavesNoClass({ kind: 'enter', fromClass: null }))
  })

  test('it can no longer be set once nothing is left to cancel', ({ assert }) => {
    const open = { kind: 'leave', status: 'submitted', fromClass: null, planned: PLANNED }
    assert.isFalse(facts.startedSince(open))
    assert.isTrue(facts.startedSince({ ...open, planned: null }))
    assert.isFalse(facts.startedSince({ ...open, planned: null, status: 'applied' }))
    assert.isFalse(facts.startedSince({ ...open, planned: null, fromClass: '4A' }))
  })

  test('moving on {day}: the class of the roll date is certain: {certain}')
    .with([
      { day: '2026-12-27', certain: true },
      { day: '2027-06-19', certain: true },
      // The class of the roll date may have begun that very day.
      { day: '2026-12-26', certain: false },
      { day: '2026-10-01', certain: false },
      { day: '2027-07-12', certain: false },
      { day: null, certain: false },
    ])
    .run(({ assert }, { day, certain }) => {
      const year = { startsOn: '2026-07-13', endsOn: '2027-06-19' }
      assert.equal(facts.leavesClassOfRollDate(day, '2026-12-26', year), certain)
    })

  test('a class of the next school year, or none chosen, is never certain', ({ assert }) => {
    const next = { startsOn: '2027-07-12', endsOn: '2028-06-17' }
    assert.isFalse(facts.leavesClassOfRollDate('2027-07-13', '2026-12-26', next))
    assert.isFalse(facts.leavesClassOfRollDate('2026-12-27', '2026-12-26', undefined))
  })
})
