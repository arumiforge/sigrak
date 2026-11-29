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

function oklchToRgb(value) {
  const m = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+))?\s*\)$/)
  if (!m) return null
  const [L, C, H] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180]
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
  const rgb = lin.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
  return { rgb, alpha: m[4] === undefined ? 1 : Number(m[4]) }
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

if (process.argv.includes('--markdown')) {
  console.log('| Pair | Needs | Light | Dark |')
  console.log('|---|---|---|---|')
  for (const r of rows) {
    const cell = (c) => `${c.value.toFixed(2)}${c.ok ? '' : ' **fails**'}`
    console.log(`| \`${r.fg}\` on \`${r.bg}\` | ${r.min} | ${cell(r.cells[0])} | ${cell(r.cells[1])} |`)
  }
} else {
  const width = Math.max(...rows.map((r) => `${r.fg} on ${r.bg}`.length))
  console.log(`${'pair'.padEnd(width)}  need  light   dark`)
  for (const r of rows) {
    const cell = (c) => `${c.value.toFixed(2).padStart(5)}${c.ok ? ' ' : '!'}`
    console.log(
      `${`${r.fg} on ${r.bg}`.padEnd(width)}  ${String(r.min).padEnd(4)}  ${cell(r.cells[0])}  ${cell(r.cells[1])}`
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
