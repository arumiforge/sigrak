/**
 * Keeps the once-shown secrets (D-688) out of the browser history.
 * Inertia stores a page's props in `window.history.state`; the server
 * encrypts that entry for a page that carries `issuedPassword` or
 * `whatsAppLink`, and the page also replaces its entry with both props
 * set to null as soon as the panel holds them. Back, Forward and a
 * reload then find nothing to show, which keeps "Hanya tampil sekali"
 * true while the open panel stays until "Selesai".
 */
export const ONCE_SHOWN_KEYS = ['issuedPassword', 'whatsAppLink'] as const

type Props = Record<string, unknown>

/** True when the props still carry a once-shown secret. */
export function hasOnceShown(props: Props) {
  return ONCE_SHOWN_KEYS.some((key) => props[key] !== null && props[key] !== undefined)
}

/** The same props with both once-shown values set to null. */
export function withoutOnceShown<T extends Props>(props: T): T {
  return { ...props, issuedPassword: null, whatsAppLink: null }
}

/** The part of Inertia's router this needs (a fake in the unit tests). */
export type ReplacingRouter = {
  replace: (params: {
    props: (props: Props) => Props
    preserveState: boolean
    preserveScroll: boolean
    preserveFlash: boolean
  }) => void
}

/**
 * Replaces the current history entry with the secrets nulled: a
 * client-side visit, so no request to the server, the same URL, the
 * component state (the open panel), the scroll position and the flash
 * toast all kept.
 */
export function scrubOnceShownFromHistory(router: ReplacingRouter) {
  router.replace({
    props: (props) => withoutOnceShown(props),
    preserveState: true,
    preserveScroll: true,
    preserveFlash: true,
  })
}
