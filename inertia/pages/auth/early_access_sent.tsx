import { Head, Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

type Props = {
  /** Null when the page is opened without just applying. */
  kind: 'school' | 'teacher' | null
  quotaFull: boolean
}

/**
 * /daftar/terkirim (RS-32): the result page after applying for early
 * access, with the next steps (docs/fondasi/feedback.md: the end of a
 * flow is a page, not a toast).
 */
export default function EarlyAccessSent({ kind, quotaFull }: Props) {
  const t = useT()
  const steps = ['step_mail', 'step_review', 'step_result'] as const

  return (
    <>
      <Head title={t('early_access.sent.title')} />
      <Icon name="success" size={32} className="text-success" />
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t('early_access.sent.title')}
      </h1>
      <p className="mt-2" data-testid="sent-body">
        {t(kind ? `early_access.sent.body_${kind}` : 'early_access.sent.body')}
      </p>
      {quotaFull && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-warning/35 bg-warning-soft p-3 text-sm"
          data-testid="sent-quota-full"
        >
          {t('early_access.sent.quota_full')}
        </p>
      )}

      <h2 className="mt-6 text-lg font-bold">{t('early_access.sent.next_heading')}</h2>
      <ol className="mt-3 space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
            >
              {index + 1}
            </span>
            <span className="pt-0.5">{t(`early_access.sent.${step}`)}</span>
          </li>
        ))}
      </ol>

      <Button asChild variant="outline" className="mt-8 w-full">
        <Link href="/masuk">{t('early_access.sent.back')}</Link>
      </Button>
    </>
  )
}
