import { Form } from '@inertiajs/react'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

/**
 * The free beta month on a school or a person in the console (RS-32,
 * D-498): when it ends, and "Tambah hari akses awal" for staff who may
 * extend trials (same powers and limit, D-481). `maxDays` is the limit
 * of `trials.extend`; staff with `trials.manage` get the full range.
 * The days field starts at `defaultDays` (`early_access.extend_default_days`).
 */
export function BetaPeriod({
  endsAt,
  action,
  canExtend,
  maxDays,
  defaultDays,
}: {
  endsAt: string
  action: string
  canExtend: boolean
  maxDays: number
  defaultDays: number
}) {
  const t = useT()
  const running = new Date(endsAt) > new Date()

  return (
    <div className="space-y-3" data-testid="beta-period">
      <p>
        {running
          ? t('early_access.beta.active', { date: formatShortDate(endsAt) })
          : t('early_access.beta.ended', { date: formatShortDate(endsAt) })}{' '}
        <span className="text-muted-foreground">{t('early_access.beta.after')}</span>
      </p>
      {canExtend && (
        <Form
          action={action}
          method="post"
          options={{ preserveScroll: true }}
          className="flex flex-wrap items-end gap-3"
        >
          {({ errors, processing }) => (
            <>
              <div className="w-40">
                <TextField
                  label={t('early_access.beta.days')}
                  name="days"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={maxDays}
                  defaultValue={Math.min(defaultDays, maxDays)}
                  required
                  error={errors.days}
                />
              </div>
              <Button type="submit" variant="outline" disabled={processing}>
                {t('early_access.beta.submit')}
              </Button>
              <p className="basis-full text-sm text-muted-foreground">
                {t('early_access.beta.limit', { days: maxDays })}
              </p>
            </>
          )}
        </Form>
      )}
    </div>
  )
}
