export type FormulaPartType =
  | { kind: 'sym'; text: string }
  | { kind: 'op'; text: string }
  | { kind: 'var'; index: number }
  | { kind: 'frac'; top: FormulaPartType[]; bottom: FormulaPartType[] }
  | { kind: 'root'; body: FormulaPartType[] }
  | { kind: 'sup'; body: FormulaPartType[] }

export type ParamType = {
  symbol: string
  name: string
  min: number
  max: number
  step: number
  value: number
  demo: number
  format: (value: number) => string
  insight: (values: number[]) => string
}

export type TopicType = {
  id: 'wave' | 'projectile' | 'pendulum' | 'growth'
  tab: string
  question: string
  summary: string
  formula: FormulaPartType[]
  params: ParamType[]
}

export type DoodleType = {
  kind: 'triangle' | 'circle' | 'parabola' | 'vectors' | 'formula'
  text?: string
  x: number
  y: number
  size?: number
  tilt: number
}

export const LETTER_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']

export const BOARD = {
  dragRange: 260,
  demoLetter: 3.4,
  demoGap: 0.5,
  autoAdvance: true,
  follow: 0.14,
  trail: 950,
  trailCount: 8,
  drawOn: 1.2,
  glow: 0.6
}

export const DOODLES: DoodleType[] = [
  { kind: 'triangle', x: 9, y: 14, size: 84, tilt: -6 },
  { kind: 'formula', text: 'a² + b² = c²', x: 16, y: 52, tilt: 3 },
  { kind: 'parabola', x: 6, y: 80, size: 78, tilt: 4 },
  { kind: 'formula', text: 'sin²θ + cos²θ = 1', x: 21, y: 94, tilt: -3 },
  { kind: 'circle', x: 90, y: 12, size: 76, tilt: 0 },
  { kind: 'formula', text: '∫ 2x dx = x² + C', x: 84, y: 48, tilt: -3 },
  { kind: 'vectors', x: 93, y: 80, size: 80, tilt: 5 },
  { kind: 'formula', text: 'F = ma', x: 79, y: 94, tilt: 2 }
]

const sym = (text: string): FormulaPartType => ({ kind: 'sym', text })
const op = (text: string): FormulaPartType => ({ kind: 'op', text })
const letter = (index: number): FormulaPartType => ({ kind: 'var', index })
const frac = (top: FormulaPartType[], bottom: FormulaPartType[]): FormulaPartType => ({ kind: 'frac', top, bottom })
const root = (body: FormulaPartType[]): FormulaPartType => ({ kind: 'root', body })
const sup = (body: FormulaPartType[]): FormulaPartType => ({ kind: 'sup', body })

const WORLDS = [
  { name: 'the Moon', g: 1.62 },
  { name: 'Mars', g: 3.71 },
  { name: 'Earth', g: 9.81 },
  { name: 'Jupiter', g: 24.79 }
]

export const nearestWorld = (g: number) =>
  WORLDS.reduce((best, world) => (Math.abs(world.g - g) < Math.abs(best.g - g) ? world : best))

const period = (length: number, g: number) => 2 * Math.PI * Math.sqrt(length / g)

const money = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`

export const TOPICS: TopicType[] = [
  {
    id: 'wave',
    tab: 'Sine wave',
    question: 'What happens to a wave when ω gets bigger?',
    summary: 'A sine wave is just a point going round a circle, written down over time.',
    formula: [sym('y'), op(' = '), letter(0), op(' sin('), letter(1), sym('x'), op(' + '), letter(2), op(')')],
    params: [
      {
        symbol: 'A',
        name: 'Amplitude',
        min: 0.3,
        max: 1.6,
        step: 0.01,
        value: 1,
        demo: 1.55,
        format: value => value.toFixed(2),
        insight: () => 'A sets the size of the circle, so the wave stands exactly that tall.'
      },
      {
        symbol: 'ω',
        name: 'Frequency',
        min: 0.6,
        max: 3.2,
        step: 0.05,
        value: 1.2,
        demo: 2.9,
        format: value => value.toFixed(2),
        insight: () => 'ω spins the circle faster, so the waves crowd closer together.'
      },
      {
        symbol: 'φ',
        name: 'Phase',
        min: 0,
        max: 2,
        step: 0.01,
        value: 0,
        demo: 1,
        format: value => `${value.toFixed(2)}π`,
        insight: () => 'φ only changes where the point starts on the circle. The wave keeps its shape.'
      }
    ]
  },
  {
    id: 'projectile',
    tab: 'Projectile range',
    question: 'Why does a 45° throw fly the farthest?',
    summary: 'How far it lands depends on three things only: speed, angle and gravity.',
    formula: [sym('R'), op(' = '), frac([letter(0), sup([op('2')]), op(' sin 2'), letter(1)], [letter(2)])],
    params: [
      {
        symbol: 'v',
        name: 'Speed',
        min: 5,
        max: 30,
        step: 0.5,
        value: 16,
        demo: 26,
        format: value => `${value.toFixed(1)} m/s`,
        insight: () => 'v is squared: throw twice as fast and it lands four times as far.'
      },
      {
        symbol: 'θ',
        name: 'Angle',
        min: 10,
        max: 80,
        step: 1,
        value: 35,
        demo: 72,
        format: value => `${Math.round(value)}°`,
        insight: values => {
          const angle = Math.round(values[1])

          if (Math.abs(angle - 45) <= 1) return '45° flies furthest: that is where sin 2θ peaks.'

          return `${angle}° lands in exactly the same spot as ${90 - angle}°. Try it.`
        }
      },
      {
        symbol: 'g',
        name: 'Gravity',
        min: 1.6,
        max: 24.8,
        step: 0.1,
        value: 9.8,
        demo: 1.6,
        format: value => `${value.toFixed(1)} m/s²`,
        insight: values => {
          const world = nearestWorld(values[2])
          const ratio = 9.81 / values[2]

          if (world.name === 'Earth') return 'This is Earth’s pull. Weaken it and the same throw sails further.'

          return `With gravity like ${world.name}’s, the same throw flies ${ratio.toFixed(1)}× as far as on Earth.`
        }
      }
    ]
  },
  {
    id: 'pendulum',
    tab: 'Pendulum period',
    question: 'Why does a longer pendulum swing slower?',
    summary: 'The weight of the bob isn’t in the formula. Heavy or light, it keeps the same time.',
    formula: [sym('T'), op(' = 2π'), root([frac([letter(0)], [letter(1)])])],
    params: [
      {
        symbol: 'L',
        name: 'Length',
        min: 0.25,
        max: 2.5,
        step: 0.05,
        value: 1,
        demo: 2.4,
        format: value => `${value.toFixed(2)} m`,
        insight: values =>
          `L sits under a square root: four times longer is only twice as slow. One swing: ${period(values[0], values[1]).toFixed(2)} s.`
      },
      {
        symbol: 'g',
        name: 'Gravity',
        min: 1.6,
        max: 24.8,
        step: 0.1,
        value: 9.8,
        demo: 1.6,
        format: value => `${value.toFixed(1)} m/s²`,
        insight: values =>
          `With gravity like ${nearestWorld(values[1]).name}’s, one swing takes ${period(values[0], values[1]).toFixed(2)} s.`
      }
    ]
  },
  {
    id: 'growth',
    tab: 'Compound interest',
    question: 'Why does saved money grow faster every year?',
    summary: 'Small, steady growth bends into a curve that climbs faster every single year.',
    formula: [sym('A'), op(' = '), letter(0), op('(1 + '), letter(1), op(')'), sup([letter(2)])],
    params: [
      {
        symbol: 'P',
        name: 'Start with',
        min: 100,
        max: 5000,
        step: 50,
        value: 1000,
        demo: 4000,
        format: money,
        insight: () => 'Start with more and the whole curve scales up. Its shape never changes.'
      },
      {
        symbol: 'r',
        name: 'Rate a year',
        min: 1,
        max: 15,
        step: 0.5,
        value: 7,
        demo: 14,
        format: value => `${value.toFixed(1)}%`,
        insight: values =>
          `At ${values[1].toFixed(1)}% a year, money doubles about every ${(72 / values[1]).toFixed(1)} years: the rule of 72.`
      },
      {
        symbol: 'n',
        name: 'Years',
        min: 1,
        max: 40,
        step: 1,
        value: 20,
        demo: 40,
        format: value => `${Math.round(value)} yrs`,
        insight: values => {
          const growth = (1 + values[1] / 100) ** Math.round(values[2])

          return `After ${Math.round(values[2])} years it is worth ${money(values[0] * growth)}, ${growth.toFixed(1)}× what went in.`
        }
      }
    ]
  }
]

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const mod = (value: number, size: number) => ((value % size) + size) % size

export const snapTo = (value: number, param: ParamType) => {
  const stepped = Math.round((clamp(value, param.min, param.max) - param.min) / param.step) * param.step + param.min

  return Number(clamp(stepped, param.min, param.max).toFixed(4))
}

export const niceStep = (raw: number) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1e-6)))

  return [1, 2, 5, 10].map(factor => factor * power).find(step => step >= raw) ?? 10 * power
}
