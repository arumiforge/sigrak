/**
 * The browser tab title of every page, on the server (SSR) and in the
 * browser: "Judul · SIGRAK", or the product name alone. On staging the
 * title starts with "[Staging]" (D-567, D-569), so a tab never passes
 * for production; `setTitlePrefix` is called once at start from the
 * shared `appEnvironment` prop.
 */
let prefix = ''

export const STAGING_TITLE_PREFIX = '[Staging] '

export function setTitlePrefix(value: string) {
  prefix = value
}

export function pageTitle(title: string) {
  return `${prefix}${title ? `${title} · SIGRAK` : 'SIGRAK'}`
}
