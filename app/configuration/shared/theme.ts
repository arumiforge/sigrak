import logger from '@adonisjs/core/services/logger'
import { registry } from '../registry.js'
import { THEME_RADIUS, TOKEN_FIELDS } from '../registry/appearance.js'
import { settings } from '../settings.js'
import { defaultOf } from '../types.js'

/**
 * The theme in the page (D-574, D-575): the server template
 * (resources/views/inertia_layout.edge) writes the `theme.tokens`
 * values that differ from the code default into one `<style>` block, so
 * the first paint already has them; the default theme stays exactly
 * inertia/css/tokens.css and gets no block at all.
 *
 * Every value is checked again here, whatever the store holds: a colour
 * only as `#rrggbb`, the radius only as a number with `rem` or `px`
 * (`THEME_RADIUS`). Anything else is left out, so no stored text can
 * end the style block or add a rule.
 *
 * Selectors follow tokens.css (light on `:root`, dark under
 * `prefers-color-scheme: dark` without `.light`, and `.dark`), one step
 * more specific (`html:root`) so the block wins whatever order the
 * stylesheets arrive in (Vite injects them after it in development).
 */

type TokenSet = Record<(typeof TOKEN_FIELDS)[number], string>
type ThemeTokens = { light: TokenSet; dark: TokenSet; radius: string }

const COLOUR = /^#[0-9a-fA-F]{6}$/

/**
 * Field → CSS variables (tokens.css). The sidebar's primary, accent,
 * border and ring carry the same values as the page's in both modes, so
 * they follow them.
 */
const SIDEBAR_MIRRORS: Partial<Record<(typeof TOKEN_FIELDS)[number], string>> = {
  primary: '--sidebar-primary',
  primary_foreground: '--sidebar-primary-foreground',
  accent: '--sidebar-accent',
  accent_foreground: '--sidebar-accent-foreground',
  border: '--sidebar-border',
  ring: '--sidebar-ring',
}

function variablesOf(field: (typeof TOKEN_FIELDS)[number]) {
  const own = `--${field.replaceAll('_', '-')}`
  const mirror = SIDEBAR_MIRRORS[field]
  return mirror ? [own, mirror] : [own]
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

/** The declarations of one mode whose colour differs from the default. */
function changedColours(value: unknown, fallback: Record<string, unknown>) {
  const set = asRecord(value)
  const lines: string[] = []
  for (const field of TOKEN_FIELDS) {
    const colour = set[field]
    if (typeof colour !== 'string' || !COLOUR.test(colour)) continue
    const base = fallback[field]
    if (typeof base === 'string' && base.toLowerCase() === colour.toLowerCase()) continue
    for (const name of variablesOf(field)) lines.push(`${name}:${colour.toLowerCase()}`)
  }
  return lines
}

/**
 * The CSS for `value` against `defaults` (both `theme.tokens` values);
 * '' when nothing differs. Pure, for the tests.
 */
export function themeCss(value: unknown, defaults: ThemeTokens): string {
  const tokens = asRecord(value)
  const light = changedColours(tokens.light, asRecord(defaults.light))
  const dark = changedColours(tokens.dark, asRecord(defaults.dark))
  const radius = tokens.radius
  if (typeof radius === 'string' && THEME_RADIUS.test(radius) && radius !== defaults.radius) {
    light.push(`--radius:${radius}`)
  }
  let css = ''
  if (light.length > 0) css += `html:root{${light.join(';')}}`
  if (dark.length > 0) {
    const block = dark.join(';')
    css += `@media (prefers-color-scheme: dark){html:root:not(.light){${block}}}`
    css += `html:root.dark{${block}}`
  }
  return css
}

/**
 * The page's theme block (shared with the template by
 * app/middleware/inertia_middleware.ts). A failed read gives no block:
 * the page then draws with tokens.css, never with an error.
 */
export async function themeStyle(): Promise<string> {
  try {
    const value = await settings.get('theme.tokens')
    return themeCss(value, defaultOf(registry.get('theme.tokens')) as ThemeTokens)
  } catch (error) {
    logger.warn({ err: error }, 'Theme settings read failed; tokens.css used')
    return ''
  }
}
