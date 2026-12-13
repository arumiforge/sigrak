import { test } from '@japa/runner'
import { formatNumber } from '#services/i18n/format'

/**
 * Settings that reach pages as props (RS-73 part e): the timetable's
 * weekdays, opening minutes and draft scope, and the map's count steps.
 * A changed value must change what the page computes; without a value
 * the page keeps today's defaults. inertia/ is a separate TypeScript
 * project, so its modules load at run time.
 */
const timetablePath = '../../inertia/components/timetable/form_defaults.ts'
const stepsPath = '../../inertia/components/maps/count_scale.ts'

type Level = 'village' | 'district' | 'regency'
type Steps = { limit: number; breaks: Partial<Record<Level, number[]>> }

const timetable = (await import(timetablePath)) as {
  WEEKDAYS: readonly number[]
  shownWeekdays: (weekdays: number[] | null | undefined, extra?: number[]) => number[]
  openingMinutesOf: (defaults: { openingMinutes?: number } | null | undefined) => number
  defaultDraftTarget: (scope: 'all' | 'one' | undefined, classes: { publicId: string }[]) => string
}
const steps = (await import(stepsPath)) as {
  COUNT_COLORS: readonly string[]
  countLimit: (steps?: Steps | null) => number
  countBreaks: (level: Level, steps?: Steps | null) => number[]
  fillSteps: (level: Level, steps?: Steps | null) => (string | number)[]
  stepLabelsWith: (
    format: (value: number) => string,
    level: Level,
    own: boolean,
    steps?: Steps | null
  ) => { color: string; label: string }[]
}
/** The legend as the page builds it, with the shared number format. */
const stepLabels = (level: Level, own: boolean, given?: Steps | null) =>
  steps.stepLabelsWith((value) => formatNumber(value), level, own, given)

test.group('Timetable form defaults from the settings', () => {
  test('the weekdays shown follow timetable.weekdays', ({ assert }) => {
    assert.deepEqual(timetable.shownWeekdays(undefined), [1, 2, 3, 4, 5, 6])
    assert.deepEqual(timetable.shownWeekdays([]), [1, 2, 3, 4, 5, 6])
    assert.deepEqual(timetable.shownWeekdays([5, 1, 2, 3, 4]), [1, 2, 3, 4, 5])
    // Sunday cannot hold a timetable row; repeats count once.
    assert.deepEqual(timetable.shownWeekdays([1, 1, 3, 7]), [1, 3])
    assert.deepEqual(timetable.shownWeekdays([7]), [1, 2, 3, 4, 5, 6])
  })

  test('a day left out still shows when it holds rows', ({ assert }) => {
    assert.deepEqual(timetable.shownWeekdays([1, 2, 3, 4, 5], [6, 2]), [1, 2, 3, 4, 5, 6])
    assert.deepEqual(timetable.shownWeekdays([1, 2], [7]), [1, 2])
  })

  test('a new opening row takes timetable.opening_minutes', ({ assert }) => {
    assert.equal(timetable.openingMinutesOf(undefined), 30)
    assert.equal(timetable.openingMinutesOf({}), 30)
    assert.equal(timetable.openingMinutesOf({ openingMinutes: 45 }), 45)
  })

  test('a new draft starts with timetable.compose.default_scope', ({ assert }) => {
    const classes = [{ publicId: 'k-1' }, { publicId: 'k-2' }]
    assert.equal(timetable.defaultDraftTarget(undefined, classes), 'all')
    assert.equal(timetable.defaultDraftTarget('all', classes), 'all')
    assert.equal(timetable.defaultDraftTarget('one', classes), 'k-1')
    assert.equal(timetable.defaultDraftTarget('one', []), 'all')
  })
})

test.group('Map count steps from the settings', () => {
  test('without countSteps the legend is today’s', ({ assert }) => {
    assert.deepEqual(
      stepLabels('village', false).map((step) => step.label),
      ['<5', '5–9', '10–24', '25–49', '≥50']
    )
    assert.deepEqual(
      stepLabels('regency', true).map((step) => step.label),
      ['1–4', '5–999', '1.000–1.999', '2.000–3.999', '≥4.000']
    )
    assert.deepEqual(steps.fillSteps('district'), [
      steps.COUNT_COLORS[0],
      5,
      steps.COUNT_COLORS[1],
      100,
      steps.COUNT_COLORS[2],
      200,
      steps.COUNT_COLORS[3],
      300,
      steps.COUNT_COLORS[4],
    ])
  })

  test('a changed limit and breaks change the legend and the fills', ({ assert }) => {
    const changed: Steps = { limit: 10, breaks: { village: [10, 20, 40, 80] } }
    assert.equal(steps.countLimit(changed), 10)
    assert.deepEqual(
      stepLabels('village', false, changed).map((step) => step.label),
      ['<10', '10–19', '20–39', '40–79', '≥80']
    )
    assert.deepEqual(
      stepLabels('village', true, changed).map((step) => step.label),
      ['1–9', '10–19', '20–39', '40–79', '≥80']
    )
    assert.deepEqual(steps.fillSteps('village', changed).filter(Number.isFinite), [10, 20, 40, 80])
    // A level the setting leaves out keeps its defaults.
    assert.deepEqual(steps.countBreaks('district', changed), [5, 100, 200, 300])
  })

  test('the shared legend never overlaps when the limit is not the first break', ({
    assert,
  }) => {
    // Limit above the first break: counts below 10 are withheld (first
    // colour), so the 5–9 step never shows and leaves the legend.
    const high: Steps = { limit: 10, breaks: { village: [5, 10, 25] } }
    const highLabels = stepLabels('village', false, high)
    assert.deepEqual(
      highLabels.map((step) => step.label),
      ['<10', '10–24', '≥25']
    )
    assert.deepEqual(
      highLabels.map((step) => step.color),
      [steps.COUNT_COLORS[0], steps.COUNT_COLORS[3], steps.COUNT_COLORS[4]]
    )
    assert.deepEqual(
      stepLabels('village', true, high).map((step) => step.label),
      ['1–4', '5–9', '10–24', '≥25']
    )

    // Limit below the first break: 3–4 share the first colour with the
    // withheld counts, so that colour reads "<5".
    const low: Steps = { limit: 3, breaks: { village: [5, 10] } }
    assert.deepEqual(
      stepLabels('village', false, low).map((step) => step.label),
      ['<5', '5–9', '≥10']
    )

    // Limit inside a step: that step starts at the limit.
    const inside: Steps = { limit: 7, breaks: { village: [5, 10] } }
    assert.deepEqual(
      stepLabels('village', false, inside).map((step) => step.label),
      ['<7', '7–9', '≥10']
    )
  })

  test('breaks are sorted, kept to the palette and spread over it', ({ assert }) => {
    const unsorted: Steps = { limit: 5, breaks: { village: [50, 5, 25, 5, 10, 100] } }
    assert.deepEqual(steps.countBreaks('village', unsorted), [5, 10, 25, 50])

    const two: Steps = { limit: 5, breaks: { village: [5, 20] } }
    const labels = stepLabels('village', false, two)
    assert.deepEqual(
      labels.map((step) => step.label),
      ['<5', '5–19', '≥20']
    )
    assert.deepEqual(
      labels.map((step) => step.color),
      [steps.COUNT_COLORS[0], steps.COUNT_COLORS[2], steps.COUNT_COLORS[4]]
    )
  })
})
