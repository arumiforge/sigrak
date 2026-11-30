import { test } from '@japa/runner'
import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'

/**
 * The plain logic behind the UX-02 base components and patterns. inertia/
 * is a separate TypeScript project, so its files are loaded at run time
 * (as in motion.spec.ts).
 */
const load = async <T>(path: string) => (await import(`../../inertia/${path}`)) as T

const tones = await load<{
  ICON_BOX_SIZES: readonly string[]
  ICON_BOX_TONES: readonly string[]
  CATEGORY_TONES: readonly string[]
  iconBoxSize: Record<string, { box: string; circle: string; icon: number }>
  iconBoxTone: Record<string, string>
  categoryTone: (index: number, total?: number) => string
}>('components/patterns/icon_box_tones.ts')

const countUp = await load<{
  COUNT_DURATION_MS: number
  easeOutCubic: (progress: number) => number
  countUpValue: (options: {
    from?: number
    to: number
    elapsed: number
    durationMs?: number
    decimals?: number
    reduced?: boolean
  }) => number
  countUpStart: (to: number, reduced: boolean, from?: number) => number
}>('lib/count_up.ts')

const motion = await load<{ duration: Record<string, number> }>('lib/motion.ts')

const mask = await load<{
  applyMask: (pattern: string, input: string) => string
  unmask: (pattern: string, input: string) => string
  isMaskComplete: (pattern: string, value: string) => boolean
  MASKS: Record<string, string>
}>('lib/input_mask.ts')

type Option = { value: string; label: string; keywords?: string[]; disabled?: boolean }
const filter = await load<{
  normalizeSearch: (text: string) => string
  filterOptions: (options: Option[], query: string) => Option[]
  nextEnabledIndex: (
    options: { disabled?: boolean }[],
    current: number,
    direction: 1 | -1
  ) => number
}>('lib/option_filter.ts')

const panels = await load<{
  resizeSizes: (sizes: number[], minSizes: number[], handle: number, delta: number) => number[]
}>('lib/panel_sizes.ts')

const dates = await load<{
  isoToLocalDate: (iso: string | null | undefined) => Date | undefined
  localDateToIso: (date: Date) => string
  formatDate: (iso: string) => string
}>('lib/dates.ts')

test.group('IconBox | sizes and tones (design system, Icon boxes)', () => {
  test('the four sizes match the design table', ({ assert }) => {
    assert.deepEqual([...tones.ICON_BOX_SIZES], ['sm', 'md', 'lg', 'xl'])
    assert.deepEqual(
      tones.ICON_BOX_SIZES.map((size) => tones.iconBoxSize[size].icon),
      [16, 20, 24, 32]
    )
    assert.include(tones.iconBoxSize.sm.box, 'size-8')
    assert.include(tones.iconBoxSize.md.box, 'size-10')
    assert.include(tones.iconBoxSize.lg.box, 'size-12')
    assert.include(tones.iconBoxSize.xl.box, 'size-16')
    for (const size of tones.ICON_BOX_SIZES) {
      assert.include(tones.iconBoxSize[size].circle, 'rounded-full')
    }
  })

  test('every tone has classes, all from tokens', ({ assert }) => {
    for (const tone of tones.ICON_BOX_TONES) {
      const classes = tones.iconBoxTone[tone]
      assert.isString(classes, tone)
      // No raw palette colours (green-600, white, black) and no text-muted (D-445, D-495).
      assert.notMatch(classes, /-(slate|gray|zinc|red|green|blue|amber|sky|indigo)-\d{2,3}/, tone)
      assert.notMatch(classes, /(text|bg)-(white|black)\b/, tone)
      assert.notMatch(classes, /text-muted(\s|$)/, tone)
    }
  })

  test('the 8 category hues each tint the box at 14 % and colour the icon', ({ assert }) => {
    assert.lengthOf(tones.CATEGORY_TONES, 8)
    tones.CATEGORY_TONES.forEach((tone, index) => {
      assert.equal(tone, `category-${index + 1}`)
      assert.equal(
        tones.iconBoxTone[tone],
        `bg-category-${index + 1}/14 text-category-${index + 1}`
      )
    })
    assert.include(tones.iconBoxTone['category-other'], 'text-category-other')
  })

  test('the category hues used here exist as tokens in light and dark', ({ assert }) => {
    const css = readFileSync(app.makePath('inertia/css/tokens.css'), 'utf8')
    const theme = readFileSync(app.makePath('inertia/css/app.css'), 'utf8')
    for (let n = 1; n <= 8; n++) {
      assert.isAtLeast(css.split(`--category-${n}:`).length - 1, 2, `--category-${n}`)
      assert.include(theme, `--color-category-${n}: var(--category-${n})`)
    }
  })

  test('beyond 8 categories the first 7 keep their hue and the rest are "Lainnya" (D-503)', ({
    assert,
  }) => {
    assert.deepEqual(
      Array.from({ length: 8 }, (_, index) => tones.categoryTone(index, 8)),
      [...tones.CATEGORY_TONES]
    )
    const ten = Array.from({ length: 10 }, (_, index) => tones.categoryTone(index, 10))
    assert.deepEqual(ten.slice(0, 7), tones.CATEGORY_TONES.slice(0, 7))
    assert.deepEqual(ten.slice(7), ['category-other', 'category-other', 'category-other'])
    assert.equal(tones.categoryTone(-1), 'category-other')
  })
})

test.group('StatCard | counting numbers and reduced motion', () => {
  test('counting takes --duration-count, the same as lib/motion.ts and tokens.css', ({
    assert,
  }) => {
    assert.equal(countUp.COUNT_DURATION_MS, motion.duration.count * 1000)
    const css = readFileSync(app.makePath('inertia/css/tokens.css'), 'utf8')
    assert.match(css, new RegExp(`--duration-count:\\s*${countUp.COUNT_DURATION_MS}ms`))
  })

  test('under reduced motion the final value shows at once', ({ assert }) => {
    assert.equal(countUp.countUpStart(1234, true), 1234)
    assert.equal(countUp.countUpValue({ to: 1234, elapsed: 0, reduced: true }), 1234)
    assert.equal(countUp.countUpValue({ to: 87.5, elapsed: 10, decimals: 1, reduced: true }), 87.5)
  })

  test('with motion it starts at 0, rises and ends exactly on the value', ({ assert }) => {
    assert.equal(countUp.countUpStart(1234, false), 0)
    assert.equal(countUp.countUpValue({ to: 1234, elapsed: 0 }), 0)
    const early = countUp.countUpValue({ to: 1234, elapsed: 200 })
    const later = countUp.countUpValue({ to: 1234, elapsed: 600 })
    assert.isAbove(early, 0)
    assert.isAbove(later, early)
    assert.isBelow(later, 1234)
    assert.equal(countUp.countUpValue({ to: 1234, elapsed: countUp.COUNT_DURATION_MS }), 1234)
    assert.equal(countUp.countUpValue({ to: 1234, elapsed: 5000 }), 1234)
    // Whole numbers stay whole while counting.
    assert.equal(Math.round(early), early)
  })

  test('the easing settles: fast first, never past the end', ({ assert }) => {
    assert.equal(countUp.easeOutCubic(0), 0)
    assert.equal(countUp.easeOutCubic(1), 1)
    assert.isAbove(countUp.easeOutCubic(0.5), 0.5)
    assert.equal(countUp.easeOutCubic(2), 1)
  })
})

test.group('Input mask', () => {
  test('formats digits into the pattern as they are typed or pasted', ({ assert }) => {
    assert.equal(mask.applyMask('99.99', '0730'), '07.30')
    assert.equal(mask.applyMask('99.99', '07'), '07')
    assert.equal(mask.applyMask('99.99', '073'), '07.3')
    assert.equal(mask.applyMask(mask.MASKS.nik, '3201-0123 4567.8901'), '3201012345678901')
    assert.equal(mask.applyMask(mask.MASKS.nik, '32010123456789012345'), '3201012345678901')
    assert.equal(mask.applyMask(mask.MASKS.nisn, 'a12b34'), '1234')
    assert.equal(mask.applyMask(mask.MASKS.npsn, 'P2963123'), 'P2963123')
    assert.equal(mask.applyMask('AA-99', 'ab12'), 'ab-12')
    assert.equal(mask.applyMask('AA-99', '12'), '')
  })

  test('knows when every slot is filled', ({ assert }) => {
    assert.isTrue(mask.isMaskComplete('99.99', '07.30'))
    assert.isFalse(mask.isMaskComplete('99.99', '07.3'))
    assert.isTrue(mask.isMaskComplete(mask.MASKS.nik, '3201012345678901'))
    assert.equal(mask.unmask('99.99', '07.30'), '0730')
  })
})

test.group('Combobox, multi-select and autocomplete | search', () => {
  const options: Option[] = [
    { value: 'mtk', label: 'Matematika', keywords: ['MTK', 'berhitung'] },
    { value: 'ipas', label: 'Ilmu Pengetahuan Alam dan Sosial', keywords: ['IPAS'] },
    { value: 'bind', label: 'Bahasa Indonesia' },
    { value: 'pai', label: 'Pendidikan Agama Islam dan Budi Pekerti' },
    { value: 'seni', label: 'Seni Musik', disabled: true },
  ]

  test('ignores case, accents and extra spaces', ({ assert }) => {
    assert.equal(filter.normalizeSearch('  Ēkstra   KURIKULER '), 'ekstra kurikuler')
    assert.deepEqual(
      filter.filterOptions(options, 'MATEMÁTIKA').map((option) => option.value),
      ['mtk']
    )
  })

  test('every word must match; keywords count; prefix matches come first', ({ assert }) => {
    assert.deepEqual(
      filter.filterOptions(options, 'agama budi').map((option) => option.value),
      ['pai']
    )
    assert.deepEqual(
      filter.filterOptions(options, 'berhitung').map((option) => option.value),
      ['mtk']
    )
    assert.deepEqual(
      filter.filterOptions(options, 'pe').map((option) => option.value),
      ['pai', 'ipas']
    )
    assert.lengthOf(filter.filterOptions(options, ''), options.length)
    assert.lengthOf(filter.filterOptions(options, 'fisika'), 0)
  })

  test('arrow keys skip disabled options and wrap around', ({ assert }) => {
    assert.equal(filter.nextEnabledIndex(options, 3, 1), 0)
    assert.equal(filter.nextEnabledIndex(options, 0, -1), 3)
    assert.equal(filter.nextEnabledIndex(options, -1, 1), 0)
    assert.equal(filter.nextEnabledIndex([{ disabled: true }], -1, 1), -1)
    assert.equal(filter.nextEnabledIndex([], -1, 1), -1)
  })
})

test.group('Resizable panes', () => {
  test('a handle moves the boundary between its two panels', ({ assert }) => {
    assert.deepEqual(panels.resizeSizes([30, 70], [20, 40], 0, 10), [40, 60])
    assert.deepEqual(panels.resizeSizes([30, 40, 30], [], 1, -10), [30, 30, 40])
  })

  test('neither panel goes below its minimum', ({ assert }) => {
    assert.deepEqual(panels.resizeSizes([30, 70], [20, 40], 0, -50), [20, 80])
    assert.deepEqual(panels.resizeSizes([30, 70], [20, 40], 0, 100), [60, 40])
    assert.deepEqual(panels.resizeSizes([50, 50], [], 1, 10), [50, 50])
  })
})

test.group('Date picker | YYYY-MM-DD values', () => {
  test('round-trips a date without shifting a day', ({ assert }) => {
    const date = dates.isoToLocalDate('2026-11-25')!
    assert.equal(date.getDate(), 25)
    assert.equal(date.getMonth(), 10)
    assert.equal(dates.localDateToIso(date), '2026-11-25')
    assert.equal(dates.localDateToIso(new Date(2027, 0, 5)), '2027-01-05')
  })

  test('ignores empty and malformed values; shows dates as 25 November 2026', ({ assert }) => {
    assert.isUndefined(dates.isoToLocalDate(null))
    assert.isUndefined(dates.isoToLocalDate(''))
    assert.isUndefined(dates.isoToLocalDate('25/11/2026'))
    assert.equal(dates.formatDate('2026-11-25'), '25 November 2026')
  })
})
