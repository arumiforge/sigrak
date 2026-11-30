/**
 * The price calculator on sigrak.com/harga/hitung (UX-12c, D-503).
 * Only decided prices (D-157 plans, D-158 add-ons, D-500 SIGRAK
 * Pengawas undecided): every amount is here once, in whole rupiah per
 * school year. A unit test checks that the pricing page's copy names
 * the same amounts. Plain functions without imports, so the unit tests
 * load them in Node.
 */
export const PRICES = {
  /** SIGRAK Guru (D-157). */
  teacher: 60_000,
  /** SIGRAK Guru when the teacher's school has SIGRAK Sekolah (D-157). */
  teacherAtSchool: 50_000,
  /** SIGRAK Sekolah: principal and operator accounts (D-157). */
  school: 100_000,
  /** Each add-on a school with SIGRAK Sekolah switches on (D-158). */
  addOn: 50_000,
} as const

/** The D-158 add-ons in the pricing page's order; copy `marketing_tools.calculator.add_ons.*`. */
export const ADD_ONS = ['tka', 'games', 'report', 'finance', 'school_book', 'student_book'] as const
export type AddOn = (typeof ADD_ONS)[number]

/** Add-ons whose slice has not shipped: still priced, tagged "Segera hadir" (as on /harga). */
export const SOON_ADD_ONS: readonly AddOn[] = ['student_book']

export const PAYERS = ['teacher', 'school', 'supervisor'] as const
export type Payer = (typeof PAYERS)[number]

/** Most teachers the school calculator counts (an SD/MI school is far smaller). */
export const MAX_TEACHERS = 200

export type CalculatorState = {
  payer: Payer
  /** Teacher: whether their school has SIGRAK Sekolah. */
  schoolSubscribed: boolean
  /** School: teachers who will buy SIGRAK Guru at the school price. */
  teachers: number
  /** School: the add-ons switched on, in ADD_ONS order. */
  addOns: AddOn[]
}

export const DEFAULT_STATE: CalculatorState = {
  payer: 'teacher',
  schoolSubscribed: false,
  teachers: 0,
  addOns: [],
}

export type QuoteLine = {
  key: 'teacher' | 'teacher_school' | 'school' | `add_on.${AddOn}` | 'teachers'
  amount: number
  /** For `teachers`: how many teachers the line counts. */
  count?: number
}

export type Quote =
  | {
      priced: true
      lines: QuoteLine[]
      /** What the school pays (0 for a teacher). */
      schoolTotal: number
      /** What each teacher pays for SIGRAK Guru. */
      teacherEach: number
      /** All teachers counted together (school), or the one teacher. */
      teachersTotal: number
      /** Everything together. */
      total: number
    }
  | { priced: false }

/** The yearly cost for a state; SIGRAK Pengawas has no decided price (D-500). */
export function quote(state: CalculatorState): Quote {
  if (state.payer === 'supervisor') return { priced: false }
  if (state.payer === 'teacher') {
    const each = state.schoolSubscribed ? PRICES.teacherAtSchool : PRICES.teacher
    return {
      priced: true,
      lines: [{ key: state.schoolSubscribed ? 'teacher_school' : 'teacher', amount: each }],
      schoolTotal: 0,
      teacherEach: each,
      teachersTotal: each,
      total: each,
    }
  }
  const teachers = clampTeachers(state.teachers)
  const addOns = ADD_ONS.filter((addOn) => state.addOns.includes(addOn))
  const lines: QuoteLine[] = [
    { key: 'school', amount: PRICES.school },
    ...addOns.map((addOn) => ({ key: `add_on.${addOn}` as const, amount: PRICES.addOn })),
  ]
  const schoolTotal = PRICES.school + addOns.length * PRICES.addOn
  const teachersTotal = teachers * PRICES.teacherAtSchool
  if (teachers > 0) {
    lines.push({ key: 'teachers', amount: teachersTotal, count: teachers })
  }
  return {
    priced: true,
    lines,
    schoolTotal,
    teacherEach: PRICES.teacherAtSchool,
    teachersTotal,
    total: schoolTotal + teachersTotal,
  }
}

export function clampTeachers(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(MAX_TEACHERS, Math.max(0, Math.trunc(value)))
}

/* ----------------------------------------------------------------------
 * URL state: a principal can share the calculation as a link. Indonesian
 * names in the address bar (D-149): ?untuk=sekolah&guru=12&tambahan=rapor
 * -------------------------------------------------------------------- */

const PAYER_SLUGS: Record<Payer, string> = {
  teacher: 'guru',
  school: 'sekolah',
  supervisor: 'pengawas',
}

const ADD_ON_SLUGS: Record<AddOn, string> = {
  tka: 'simulasi-tka',
  games: 'game-kelas',
  report: 'rapor',
  finance: 'keuangan',
  school_book: 'buku-sekolah',
  student_book: 'buku-induk',
}

function keyOf<T extends string>(slugs: Record<T, string>, slug: string | null): T | null {
  if (!slug) return null
  const found = (Object.keys(slugs) as T[]).find((key) => slugs[key] === slug)
  return found ?? null
}

/** Reads `?untuk=…&berlangganan=ya&guru=…&tambahan=…`; unknown values fall back to the defaults. */
export function parseState(search: string): CalculatorState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const payer = keyOf(PAYER_SLUGS, params.get('untuk')) ?? DEFAULT_STATE.payer
  const addOns = (params.get('tambahan') ?? '')
    .split(',')
    .map((slug) => keyOf(ADD_ON_SLUGS, slug.trim()))
    .filter((addOn): addOn is AddOn => addOn !== null)
  return {
    payer,
    schoolSubscribed: params.get('berlangganan') === 'ya',
    teachers: clampTeachers(Number(params.get('guru') ?? 0)),
    addOns: ADD_ONS.filter((addOn) => addOns.includes(addOn)),
  }
}

/** The query string for a state (without `?`); only what differs from the defaults. */
export function serializeState(state: CalculatorState): string {
  const params = new URLSearchParams()
  if (state.payer !== DEFAULT_STATE.payer) params.set('untuk', PAYER_SLUGS[state.payer])
  if (state.payer === 'teacher' && state.schoolSubscribed) params.set('berlangganan', 'ya')
  if (state.payer === 'school') {
    const teachers = clampTeachers(state.teachers)
    if (teachers > 0) params.set('guru', String(teachers))
    const addOns = ADD_ONS.filter((addOn) => state.addOns.includes(addOn))
    if (addOns.length > 0) params.set('tambahan', addOns.map((a) => ADD_ON_SLUGS[a]).join(','))
  }
  return params.toString().replace(/%2C/g, ',')
}
