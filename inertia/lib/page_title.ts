/**
 * The browser tab title of every page, on the server (SSR) and in the
 * browser: "Judul · SIGRAK", or the product name alone.
 */
export function pageTitle(title: string) {
  return title ? `${title} · SIGRAK` : 'SIGRAK'
}
