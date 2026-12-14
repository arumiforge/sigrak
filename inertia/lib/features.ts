import { usePage } from '@inertiajs/react'

/**
 * Feature switches the menus and the palette read (RS-74, D-577): the
 * shared prop `features`, `{ 'features.<name>': boolean }` for the
 * switches that gate a menu item, answered once per request by the
 * server (`features.of`). A switch the prop does not name counts as on,
 * so an item is hidden only when the server says it is off; the server
 * refuses the page itself either way.
 */
/** The switch behind Minta bantuan in app. (account menu and the palette). */
export const HELP_REQUESTS_FEATURE = 'features.help_requests'

export type FeatureFlags = Partial<Record<string, boolean>>

/** Whether a feature is on in these flags (missing means on). */
export function featureOn(flags: FeatureFlags | undefined, key: string | undefined) {
  if (!key) return true
  return flags?.[key] !== false
}

export function useFeatureFlags(): FeatureFlags {
  const props = usePage().props as { features?: FeatureFlags }
  return props.features ?? {}
}
