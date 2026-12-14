import type { IconName } from '~/components/icon'
import type { PaletteArea } from '~/components/command/actions'
import { keywordsFor } from '~/components/command/palette_logic'
import { openShortcutSheet } from '~/lib/command_ui'
import { featureOn, HELP_REQUESTS_FEATURE, type FeatureFlags } from '~/lib/features'

/**
 * The "Bantuan" group of the command palette (D-506). Each source gives
 * its entries for the open page and the typed query; the palette filters
 * and lists them in this order.
 *
 * Hook point: Panduan articles and "Tanya asisten" (the chatbot, D-393)
 * join here as new sources when their features are built; no
 * "Segera hadir" rows until then.
 */
export type PaletteEntry = {
  id: string
  /** Already translated. */
  label: string
  subtitle?: string
  icon: IconName
  keywords: string[]
  /** A hint such as "Mod+K" or "?" (lib/shortcuts.ts holds the key itself). */
  shortcut?: string
  href?: string
  run?: () => void
}

export type HelpContext = {
  area: PaletteArea
  /** The Inertia URL of the open page. */
  url: string
  query: string
  t: (key: string, values?: Record<string, string | number>) => string
  messages: Record<string, string>
  /** Shared prop `features` (RS-74): Minta bantuan is left out while its switch is off. */
  features?: FeatureFlags
}

export type HelpSource = (context: HelpContext) => PaletteEntry[]

/** app.: the Minta bantuan form, with the open page attached (R2-06). */
const askForHelp: HelpSource = ({ area, url, query, t, messages, features }) =>
  area === 'app' && featureOn(features, HELP_REQUESTS_FEATURE)
    ? [
        {
          id: 'help:ask',
          label: t('palette.help.ask'),
          subtitle: t('palette.help.ask_hint'),
          icon: 'support',
          keywords: keywordsFor(messages, 'help', 'ask'),
          // The typed query starts the message (`pesan`, D-506).
          href: `/minta-bantuan?halaman=${encodeURIComponent(url)}${
            query.trim() ? `&pesan=${encodeURIComponent(query.trim())}` : ''
          }`,
        },
      ]
    : []

/** Both areas: the shortcut sheet (`?`), also when single-key shortcuts are off. */
const keyboardShortcuts: HelpSource = ({ t, messages }) => [
  {
    id: 'help:shortcuts',
    label: t('palette.help.shortcuts'),
    subtitle: t('palette.help.shortcuts_hint'),
    icon: 'keyboard',
    keywords: keywordsFor(messages, 'help', 'shortcuts'),
    shortcut: '?',
    run: openShortcutSheet,
  },
]

export const helpSources: HelpSource[] = [askForHelp, keyboardShortcuts]

export function helpEntries(context: HelpContext): PaletteEntry[] {
  return helpSources.flatMap((source) => source(context))
}
