import { test } from '@japa/runner'
import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'
import { CONTACT_LIMITS, readContactForm } from '#publishing/contact'
import { maskEmail } from '#publishing/controllers/console_contact_messages_controller'

/**
 * UX-12c: the contact form's reading rules, the price calculator's
 * arithmetic and address state, and the demo's sample keys. The
 * inertia/ modules are a separate TypeScript project, so they are
 * loaded at run time (like shell_navigation.spec.ts).
 */
type AddOn = 'tka' | 'games' | 'report' | 'finance' | 'school_book' | 'student_book'
type State = {
  payer: 'teacher' | 'school' | 'supervisor'
  schoolSubscribed: boolean
  teachers: number
  addOns: AddOn[]
}
type Quote =
  | {
      priced: true
      lines: { key: string; amount: number; count?: number }[]
      schoolTotal: number
      teacherEach: number
      teachersTotal: number
      total: number
    }
  | { priced: false }

const pricePath = '../../inertia/components/public_tools/price_quote.ts'
const prices = (await import(pricePath)) as {
  PRICES: { teacher: number; teacherAtSchool: number; school: number; addOn: number }
  ADD_ONS: readonly AddOn[]
  MAX_TEACHERS: number
  DEFAULT_STATE: State
  quote: (state: State) => Quote
  parseState: (search: string) => State
  serializeState: (state: State) => string
}

const demoPath = '../../inertia/components/public_tools/demo_data.ts'
const demo = (await import(demoPath)) as {
  DEMO_TOPICS: readonly string[]
  DEMO_GOALS: readonly string[]
  DEMO_MODELS: readonly string[]
  DEMO_GROUPS: readonly string[]
  DEMO_TEMPLATES: readonly string[]
  BUILD_PARTS: readonly string[]
  EDITABLE_ROWS: readonly string[]
  DEMO_STEPS: readonly string[]
  resolvedModel: (model: string, topic: string) => string
  nextStep: (step: string) => string | null
}

const VALID = {
  name: '  Bu   Rina  ',
  role: 'principal',
  school: 'SD Negeri Uji, Kabupaten Uji',
  contact: 'Rina@Contoh.ID',
  topic: 'school',
  message: 'Kami ingin tahu biaya untuk dua belas guru.',
}

function lang(file: string) {
  return JSON.parse(readFileSync(app.makePath('resources/lang/id', file), 'utf8'))
}

function at(tree: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((node, key) => {
    return node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined
  }, tree)
}

test.group('Public tools | contact form', () => {
  test('a complete form becomes one message with one way back', ({ assert }) => {
    const result = readContactForm(VALID)
    assert.isTrue(result.ok)
    if (!result.ok) return
    assert.deepEqual(result.value, {
      name: 'Bu Rina',
      role: 'principal',
      school: 'SD Negeri Uji, Kabupaten Uji',
      email: 'rina@contoh.id',
      whatsapp: null,
      topic: 'school',
      message: 'Kami ingin tahu biaya untuk dua belas guru.',
    })

    const byPhone = readContactForm({ ...VALID, contact: '0812 3456 7890', school: '' })
    assert.isTrue(byPhone.ok)
    if (!byPhone.ok) return
    assert.equal(byPhone.value.whatsapp, '+6281234567890')
    assert.isNull(byPhone.value.email)
    assert.isNull(byPhone.value.school)
  })

  test('each refused field names its problem', ({ assert }) => {
    const empty = readContactForm({})
    assert.isFalse(empty.ok)
    if (empty.ok) return
    assert.deepEqual(empty.errors, {
      name: 'required',
      role: 'required',
      contact: 'required',
      topic: 'required',
      message: 'required',
    })

    const wrong = readContactForm({
      name: 'A',
      role: 'admin',
      school: 'x'.repeat(CONTACT_LIMITS.schoolMax + 1),
      contact: 'bukan-email@',
      topic: 'price',
      message: 'Halo',
    })
    assert.isFalse(wrong.ok)
    if (wrong.ok) return
    assert.deepEqual(wrong.errors, {
      name: 'short',
      role: 'invalid',
      school: 'long',
      contact: 'invalid',
      topic: 'invalid',
      message: 'short',
    })

    const tooLong = readContactForm({
      ...VALID,
      message: 'a'.repeat(CONTACT_LIMITS.messageMax + 1),
    })
    assert.deepEqual(tooLong.ok ? {} : tooLong.errors, { message: 'long' })
    assert.deepEqual(
      (readContactForm({ ...VALID, contact: '12345' }) as { errors: object }).errors,
      { contact: 'invalid' }
    )
  })

  test('control characters are dropped and long empty runs shortened', ({ assert }) => {
    const result = readContactForm({
      ...VALID,
      name: 'Bu\u0000 Rina\u0007',
      message: 'Baris satu\r\n\r\n\r\n\r\nBaris dua\u0008 selesai.',
    })
    assert.isTrue(result.ok)
    if (!result.ok) return
    assert.equal(result.value.name, 'Bu Rina')
    assert.equal(result.value.message, 'Baris satu\n\nBaris dua selesai.')
  })

  test('non-text input is treated as empty', ({ assert }) => {
    const result = readContactForm({ ...VALID, name: ['Bu Rina'], message: { text: 'x' } })
    assert.isFalse(result.ok)
    if (result.ok) return
    assert.deepEqual(result.errors, { name: 'required', message: 'required' })
  })

  test('every problem the form can report has its copy', ({ assert }) => {
    const copy = lang('marketing_tools.json')
    const problems: Record<string, string[]> = {
      name: ['required', 'short', 'long'],
      role: ['required', 'invalid'],
      school: ['long'],
      contact: ['required', 'invalid', 'long'],
      topic: ['required', 'invalid'],
      message: ['required', 'short', 'long'],
    }
    for (const [field, list] of Object.entries(problems)) {
      for (const problem of list) {
        assert.isString(at(copy, `contact.errors.${field}_${problem}`), `${field}_${problem}`)
      }
    }
  })

  test('lists mask the email address', ({ assert }) => {
    assert.equal(maskEmail('rina@contoh.id'), 'ri***@contoh.id')
    assert.equal(maskEmail('r@contoh.id'), 'r***@contoh.id')
    assert.isNull(maskEmail(null))
  })
})

test.group('Public tools | price calculator', () => {
  test('only the decided prices, as on the pricing page (D-157, D-158)', ({ assert }) => {
    assert.deepEqual(prices.PRICES, {
      teacher: 60_000,
      teacherAtSchool: 50_000,
      school: 100_000,
      addOn: 50_000,
    })
    const pricing = JSON.stringify(lang('marketing.json'))
    for (const amount of ['Rp60.000', 'Rp50.000', 'Rp100.000']) {
      assert.include(pricing, amount, `${amount} on /harga`)
    }
    assert.lengthOf(prices.ADD_ONS, 6)
  })

  test('a teacher pays the teacher price, less when the school subscribes', ({ assert }) => {
    const alone = prices.quote({ ...prices.DEFAULT_STATE, payer: 'teacher' })
    const atSchool = prices.quote({ ...prices.DEFAULT_STATE, schoolSubscribed: true })
    assert.isTrue(alone.priced && alone.total === 60_000)
    assert.isTrue(atSchool.priced && atSchool.total === 50_000)
  })

  test('a school pays its plan and add-ons; teachers pay their own', ({ assert }) => {
    const result = prices.quote({
      payer: 'school',
      schoolSubscribed: false,
      teachers: 12,
      addOns: ['report', 'tka', 'games'],
    })
    assert.isTrue(result.priced)
    if (!result.priced) return
    assert.equal(result.schoolTotal, 250_000)
    assert.equal(result.teacherEach, 50_000)
    assert.equal(result.teachersTotal, 600_000)
    assert.equal(result.total, 850_000)
    assert.deepEqual(
      result.lines.map((line) => line.key),
      ['school', 'add_on.tka', 'add_on.games', 'add_on.report', 'teachers']
    )

    const capped = prices.quote({ ...prices.DEFAULT_STATE, payer: 'school', teachers: 5000 })
    assert.isTrue(capped.priced && capped.teachersTotal === prices.MAX_TEACHERS * 50_000)
  })

  test('SIGRAK Pengawas has no price yet (D-500)', ({ assert }) => {
    assert.deepEqual(prices.quote({ ...prices.DEFAULT_STATE, payer: 'supervisor' }), {
      priced: false,
    })
  })

  test('the calculation travels in the address with Indonesian names', ({ assert }) => {
    const state: State = {
      payer: 'school',
      schoolSubscribed: false,
      teachers: 12,
      addOns: ['tka', 'report'],
    }
    const query = prices.serializeState(state)
    assert.equal(query, 'untuk=sekolah&guru=12&tambahan=simulasi-tka,rapor')
    assert.deepEqual(prices.parseState(`?${query}`), state)
    assert.equal(prices.serializeState(prices.DEFAULT_STATE), '')
    assert.equal(
      prices.serializeState({ ...prices.DEFAULT_STATE, schoolSubscribed: true }),
      'berlangganan=ya'
    )
    // Unknown or broken values fall back to the defaults.
    assert.deepEqual(prices.parseState('?untuk=kepala&guru=-4&tambahan=rapor,lainnya,<script>'), {
      ...prices.DEFAULT_STATE,
      addOns: ['report'],
    })
    assert.equal(prices.parseState('?untuk=sekolah&guru=99999').teachers, prices.MAX_TEACHERS)
  })

  test('every payer, add-on and line has its copy', ({ assert }) => {
    const copy = lang('marketing_tools.json')
    for (const addOn of prices.ADD_ONS) {
      assert.isString(at(copy, `calculator.add_ons.${addOn}`))
      assert.isString(at(copy, `calculator.add_on_details.${addOn}`))
    }
    for (const payer of ['teacher', 'school', 'supervisor']) {
      assert.isString(at(copy, `calculator.payers.${payer}`))
      assert.isString(at(copy, `calculator.payer_hints.${payer}`))
    }
    for (const line of ['teacher', 'teacher_school', 'school', 'teachers_line']) {
      assert.isString(at(copy, `calculator.quote.${line}`))
    }
  })
})

test.group('Public tools | demo sample', () => {
  test('the demo walks the four steps of the home page', ({ assert }) => {
    assert.deepEqual(demo.DEMO_STEPS, ['template', 'answer', 'build', 'review'])
    assert.equal(demo.nextStep('answer'), 'build')
    assert.isNull(demo.nextStep('review'))
    assert.equal(demo.resolvedModel('auto', 'plants'), 'inquiry')
    assert.equal(demo.resolvedModel('pjbl', 'plants'), 'pjbl')
  })

  test('every sample key has its copy, so no key ever shows', ({ assert }) => {
    const copy = lang('marketing_tools.json')
    const keys = [
      ...demo.DEMO_STEPS.flatMap((step) => [`demo.steps.${step}`, `demo.${step}.title`]),
      ...demo.DEMO_TEMPLATES.flatMap((name) => [
        `demo.template.names.${name}`,
        `demo.template.bodies.${name}`,
      ]),
      ...demo.DEMO_MODELS.map((model) => `demo.answer.models.${model}`),
      ...demo.DEMO_GROUPS.map((group) => `demo.answer.groups.${group}`),
      ...demo.BUILD_PARTS.map((part) => `demo.build.parts.${part}`),
      ...demo.EDITABLE_ROWS.map((row) => `demo.review.labels.${row}`),
      ...demo.DEMO_TOPICS.flatMap((topic) =>
        [
          'name',
          ...demo.DEMO_GOALS,
          'material',
          'dimensions',
          ...demo.EDITABLE_ROWS,
          'apply_fixed',
        ].map((key) => `demo.topics.${topic}.${key}`)
      ),
    ]
    const missing = keys.filter((key) => typeof at(copy, key) !== 'string')
    assert.deepEqual(missing, [])
  })
})
