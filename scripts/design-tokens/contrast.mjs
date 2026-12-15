#!/usr/bin/env node
/**
 * Contrast check of the design tokens (RS-25, D-495).
 *
 *   node scripts/design-tokens/contrast.mjs [--markdown]
 *
 * Reads inertia/css/tokens.css, converts each OKLCH value to sRGB and
 * prints the WCAG 2.2 contrast of every pair the app uses, for the light
 * set (`:root`) and the dark set (`:root.dark`). Text pairs need 4.5:1
 * (AA, normal text); field edges, the focus ring and chart marks need
 * 3:1 (non-text contrast). Also checks that the dark set under
 * `prefers-color-scheme` matches `:root.dark` line for line.
 *
 * UX-01 (D-501, D-503) adds the look tokens:
 * - the 8 category hues and "Lainnya" as text on the page, cards,
 *   popovers and their own 14 % tint (the category icon box and badge);
 * - text on `--gradient-brand`, `--gradient-brand-soft` and
 *   `--gradient-text` at every stop (sampled in OKLCH, as the browser
 *   interpolates them);
 * - text on `--glass` and `--glass-strong` over the lightest (white) and
 *   the darkest (black) content that can scroll under the glass.
 * `--markdown` prints the table for docs/final/design-system.md.
 * Exit code 0 when every pair passes, 1 otherwise.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const file = fileURLToPath(new URL('../../inertia/css/tokens.css', import.meta.url))
const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** The declarations of the first block that starts with `selector {`. */
function block(selector) {
  const start = css.indexOf(`${selector} {`)
  if (start === -1) throw new Error(`No block ${selector} in tokens.css`)
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) {
      const body = css.slice(css.indexOf('{', start) + 1, i)
      return Object.fromEntries(
        [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [
          m[1],
          m[2].replace(/\s+/g, ' ').replace('( ', '(').replace(' )', ')').trim(),
        ])
      )
    }
  }
  throw new Error(`Unclosed block ${selector}`)
}

function parseOklch(value) {
  const m = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/)
  if (!m) return null
  return { lch: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: m[4] === undefined ? 1 : Number(m[4]) }
}

function oklchToRgb(value) {
  const parsed = parseOklch(value)
  if (!parsed) return null
  return { rgb: lchToRgb(parsed.lch), alpha: parsed.alpha }
}

function lchToRgb([lightness, chroma, hue]) {
  const [L, C, H] = [lightness, chroma, (hue * Math.PI) / 180]
  const a = C * Math.cos(H)
  const b = C * Math.sin(H)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const lin = [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ].map((v) => Math.min(1, Math.max(0, v)))
  return lin.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
}

const hex = (rgb) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase()

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

const TEXT = 4.5
const NON_TEXT = 3
/** [foreground, background, minimum] */
const pairs = [
  ['foreground', 'background', TEXT],
  ['foreground', 'muted', TEXT],
  ['card-foreground', 'card', TEXT],
  ['popover-foreground', 'popover', TEXT],
  ['muted-foreground', 'background', TEXT],
  ['muted-foreground', 'card', TEXT],
  ['muted-foreground', 'popover', TEXT],
  ['muted-foreground', 'muted', TEXT],
  ['primary-foreground', 'primary', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'card', TEXT],
  ['primary', 'popover', TEXT],
  ['primary', 'accent', TEXT],
  ['secondary-foreground', 'secondary', TEXT],
  ['accent-foreground', 'accent', TEXT],
  ['sidebar-foreground', 'sidebar', TEXT],
  ['sidebar-primary-foreground', 'sidebar-primary', TEXT],
  ['sidebar-accent-foreground', 'sidebar-accent', TEXT],
  ['sidebar-foreground', 'sidebar-accent', TEXT],
  ...['destructive', 'success', 'warning', 'info'].flatMap((tone) => [
    [`${tone}-foreground`, tone, TEXT],
    [tone, 'background', TEXT],
    [tone, 'card', TEXT],
    [tone, 'popover', TEXT],
    [tone, `${tone}-soft`, TEXT],
  ]),
  // The staging bar (D-567): its text on both stripe colours.
  ['env-staging-foreground', 'env-staging', TEXT],
  ['env-staging-foreground', 'env-staging-stripe', TEXT],
  ['input', 'card', NON_TEXT],
  ['input', 'background', NON_TEXT],
  ['input', 'popover', NON_TEXT],
  ['ring', 'card', NON_TEXT],
  ['ring', 'background', NON_TEXT],
  ['ring', 'popover', NON_TEXT],
  ...[1, 2, 3, 4, 5].map((n) => [`chart-${n}`, 'card', NON_TEXT]),
]

const light = block(':root')
const dark = block(':root.dark')
const media = block(':root:not(.light)')
let failed = false

for (const [name, value] of Object.entries(dark)) {
  if (media[name] !== value) {
    console.error(`Dark sets differ: --${name} is "${media[name]}" under prefers-color-scheme`)
    failed = true
  }
}

function color(set, name) {
  const value = set[name]
  const parsed = value && oklchToRgb(value)
  if (!parsed || parsed.alpha !== 1) throw new Error(`--${name} is not an opaque oklch() colour`)
  return parsed.rgb
}

const rows = pairs.map(([fg, bg, min]) => {
  const cells = [light, dark].map((set) => {
    const value = ratio(color(set, fg), color(set, bg))
    if (value < min) failed = true
    return { value, ok: value >= min }
  })
  return { fg, bg, min, cells }
})

/* ---------------------------------------------------------------------
 * Look tokens (UX-01): category hues, gradients, glass
 * ------------------------------------------------------------------- */

const sets = [light, dark]
/** A token of a set; the gradients and glass live once in `:root` and follow the colours. */
const raw = (set, name) => set[name] ?? light[name]
const WHITE = [1, 1, 1]
const BLACK = [0, 0, 0]
/** `fg` at `alpha` over `bg`, composited in sRGB as the browser paints it. */
const over = (fg, alpha, bg) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha))

function lch(set, name) {
  const parsed = parseOklch(raw(set, name) ?? '')
  if (!parsed || parsed.alpha !== 1) throw new Error(`--${name} is not an opaque oklch() colour`)
  return parsed.lch
}

/** Points along an OKLCH gradient from `a` to `b` (shorter hue arc). */
function samples(a, b, steps = 8) {
  let dh = b[2] - a[2]
  if (dh > 180) dh -= 360
  if (dh < -180) dh += 360
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    return lchToRgb([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + dh * t])
  })
}

/** The colour stops of a gradient token, by the tokens it names. */
function gradientStops(name) {
  const stops = [...(raw(light, name) ?? '').matchAll(/var\(--([\w-]+)\)/g)].map((m) => m[1])
  if (stops.length !== 2) throw new Error(`--${name}: expected two var() stops`)
  return stops
}

/** `--glass`: `color-mix(in oklch, var(--card) 72%, transparent)` → card, 0.72. */
function glassOf(set, name) {
  const m = (raw(set, name) ?? '').match(
    /^color-mix\(in oklch, var\(--([\w-]+)\) ([\d.]+)%, transparent\)$/
  )
  if (!m) throw new Error(`--${name}: expected color-mix(in oklch, var(--…) N%, transparent)`)
  return { base: m[1], alpha: Number(m[2]) / 100 }
}

const CATEGORIES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `category-${n}`).concat('category-other')
/** A category's tint: the icon box and badge fill (design-system.md, Icon boxes). */
const TINT = 0.14

/** [label, minimum, (set) => lowest ratio in that set] */
const lookChecks = [
  ...CATEGORIES.flatMap((cat) => [
    [`\`${cat}\` on \`background\`, \`card\`, \`popover\``, TEXT, (set) =>
      Math.min(...['background', 'card', 'popover'].map((bg) => ratio(color(set, cat), color(set, bg))))],
    [`\`${cat}\` on its ${Math.round(TINT * 100)} % tint over \`background\`, \`card\`, \`popover\``, TEXT, (set) =>
      Math.min(
        ...['background', 'card', 'popover'].map((bg) =>
          ratio(color(set, cat), over(color(set, cat), TINT, color(set, bg)))
        )
      )],
  ]),
  ...[
    ['primary-foreground', 'gradient-brand'],
    ['foreground', 'gradient-brand-soft'],
  ].map(([fg, gradient]) => [
    `\`${fg}\` on \`${gradient}\` (every stop)`,
    TEXT,
    (set) => {
      const [a, b] = gradientStops(gradient)
      return Math.min(...samples(lch(set, a), lch(set, b)).map((stop) => ratio(color(set, fg), stop)))
    },
  ]),
  [`\`gradient-text\` (every stop) on \`background\`, \`card\``, TEXT, (set) => {
    const [a, b] = gradientStops('gradient-text')
    return Math.min(
      ...samples(lch(set, a), lch(set, b)).flatMap((stop) =>
        ['background', 'card'].map((bg) => ratio(stop, color(set, bg)))
      )
    )
  }],
  ...[
    ['foreground', 'glass'],
    ['foreground', 'glass-strong'],
    ['muted-foreground', 'glass-strong'],
    ['primary', 'glass-strong'],
  ].map(([fg, glass]) => [
    `\`${fg}\` on \`${glass}\` over white and black content`,
    TEXT,
    (set) => {
      const { base, alpha } = glassOf(set, glass)
      return Math.min(
        ...[WHITE, BLACK].map((content) => ratio(color(set, fg), over(color(set, base), alpha, content)))
      )
    },
  ]),
]

for (const [label, min, lowest] of lookChecks) {
  const cells = sets.map((set) => {
    const value = lowest(set)
    if (value < min) failed = true
    return { value, ok: value >= min }
  })
  rows.push({ label, min, cells })
}

if (process.argv.includes('--markdown')) {
  console.log('| Pair | Needs | Light | Dark |')
  console.log('|---|---|---|---|')
  for (const r of rows) {
    const cell = (c) => `${c.value.toFixed(2)}${c.ok ? '' : ' **fails**'}`
    const pair = r.label ?? `\`${r.fg}\` on \`${r.bg}\``
    console.log(`| ${pair} | ${r.min} | ${cell(r.cells[0])} | ${cell(r.cells[1])} |`)
  }
} else {
  const name = (r) => (r.label ? r.label.replaceAll('`', '') : `${r.fg} on ${r.bg}`)
  const width = Math.max(...rows.map((r) => name(r).length))
  console.log(`${'pair'.padEnd(width)}  need  light   dark`)
  for (const r of rows) {
    const cell = (c) => `${c.value.toFixed(2).padStart(5)}${c.ok ? ' ' : '!'}`
    console.log(
      `${name(r).padEnd(width)}  ${String(r.min).padEnd(4)}  ${cell(r.cells[0])}  ${cell(r.cells[1])}`
    )
  }
  console.log('\nsRGB of each token (light / dark):')
  for (const name of Object.keys(light)) {
    const l = oklchToRgb(light[name])
    const d = dark[name] && oklchToRgb(dark[name])
    if (l && l.alpha === 1) console.log(`  --${name}: ${hex(l.rgb)} / ${d ? hex(d.rgb) : '-'}`)
  }
}

if (failed) {
  console.error('\nSome pairs fail; adjust tokens.css (see design-system.md, Colour tokens).')
  process.exit(1)
}
