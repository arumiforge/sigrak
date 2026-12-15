/**
 * The browser tab title of every page, on the server (SSR) and in the
 * browser: "Judul · SIGRAK", or the product name alone. On staging the
 * title starts with "[Staging]" (D-567, D-569), so a tab never passes
 * for production. The environment comes with each render (the shared
 * `appEnvironment` prop), never from module state: the SSR process
 * serves every request from one copy of this file.
 */
export const STAGING_TITLE_PREFIX = '[Staging] '

export function pageTitle(title: string, environment = 'production') {
  const prefix = environment === 'staging' ? STAGING_TITLE_PREFIX : ''
  return `${prefix}${title ? `${title} · SIGRAK` : 'SIGRAK'}`
}
