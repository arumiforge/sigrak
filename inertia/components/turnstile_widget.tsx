import { useEffect, useRef } from 'react'
import { useT } from '~/lib/i18n'

type TurnstileApi = {
  render: (element: HTMLElement, options: { sitekey: string; language?: string }) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let loading: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('no api'))
    script.onerror = () => {
      loading = null
      reject(new Error('Turnstile did not load'))
    }
    document.head.appendChild(script)
  })
  return loading
}

/**
 * Cloudflare Turnstile inside a public form or a sign-in form (RS-32, D-502; docs/fondasi/
 * settings.md). The widget adds its own hidden `cf-turnstile-response`
 * field to the form; the server checks it. Renders nothing while
 * Turnstile is off (development, tests).
 */
export function TurnstileWidget({
  widget,
  error,
}: {
  widget: { siteKey: string } | null
  error?: string
}) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!widget || !ref.current) return
    let widgetId: string | null = null
    let cancelled = false
    loadTurnstile()
      .then((api) => {
        if (!cancelled && ref.current) {
          widgetId = api.render(ref.current, { sitekey: widget.siteKey, language: 'id' })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
    }
    // A new error means the token was spent: render a fresh widget.
  }, [widget, error])

  if (!widget) {
    return error ? <p className="text-sm font-medium text-destructive">{error}</p> : null
  }
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold">{t('common.turnstile.label')}</p>
      <div ref={ref} className="min-h-16" />
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}
