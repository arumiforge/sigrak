import { useId } from 'react'
import { useT } from '~/lib/i18n'

/**
 * The required consent tick of the early-access forms (UU PDP,
 * docs/fondasi/web-baseline.md §3), linking the privacy policy.
 */
export function ConsentField({
  privacyUrl,
  error,
  application = false,
}: {
  privacyUrl: string
  error?: string
  /**
   * The application form names what it collects, the WhatsApp number
   * included (D-502); the invitation form names the same data for the
   * account (D-504).
   */
  application?: boolean
}) {
  const t = useT()
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex min-h-11 items-start gap-3 text-sm">
        <input
          id={id}
          type="checkbox"
          name="consent"
          value="on"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0"
        />
        <span>
          {application
            ? t('early_access.apply.consent_before_application')
            : t('early_access.apply.consent_before_invitation')}{' '}
          <a
            href={privacyUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-primary underline"
          >
            {t('early_access.apply.consent_link')}
          </a>
          .
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
