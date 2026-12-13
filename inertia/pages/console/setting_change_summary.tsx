import { Form, Link, router } from '@inertiajs/react'
import {
  ChangeRow,
  ChangeWarning,
  type SettingValue,
  type Target,
} from '~/components/configuration/change_list'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Route = 'owner_confirm' | 'pending_owner' | 'pending_principal' | 'apply'

/** `Source` of app/configuration/resolve.ts. */
type Source =
  | { kind: 'env'; name: string }
  | { kind: 'default' }
  | { kind: 'value'; level: string; scopeId: number | null }

/** `configuration.source.<env|default|level>`. */
function sourceKey(source: Source) {
  return source.kind === 'value' ? source.level : source.kind
}

/** `YYYY-MM-DDTHH:mm` in WIB, the value of a `datetime-local` field. */
function wibInput(date: Date) {
  return new Date(date.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16)
}

/**
 * Bounds of the start time: now to 12 months ahead (part d, §10; the
 * server refuses later ones). Set when the field gets focus, so the
 * server render and the first client render agree.
 */
function setScheduleBounds(input: HTMLInputElement) {
  const now = new Date()
  const latest = new Date(now)
  latest.setMonth(latest.getMonth() + 12)
  input.min = wibInput(now)
  input.max = wibInput(latest)
}

type Item = {
  key: string
  /** The audit key (`trial.default_days @ global`); the page shows `settings.<key>.label`. */
  label: string
  type: string
  target: Target
  current: SettingValue
  next: SettingValue
  source: Source
  clears: boolean
  locked: boolean
  envWins: boolean
  schools: number
}

type Props = {
  items: Item[]
  route: Route
  /** The draft brings an older version back (Riwayat versi, §9). */
  restore: boolean
  twoFactorEnabled: boolean
  returnTo: string
}

/**
 * Konsol /pengaturan/ringkasan (RS-73 part b, configuration-model §8):
 * every change of the draft as old → next with its scope, the source
 * it overrides and the schools affected, and what happens next. Pemilik
 * applies it with a fresh authenticator code; other staff send it to
 * Pemilik. "Batal" drops the draft and goes back to the form. An
 * optional start time (WIB, part d §10) schedules the change.
 */
export default function SettingChangeSummary({
  items,
  route,
  restore,
  twoFactorEnabled,
  returnTo,
}: Props) {
  const t = useT()
  const needsCode = route === 'owner_confirm'
  const blocked = needsCode && !twoFactorEnabled

  return (
    <>
      <PageHeader
        title={t('configuration.summary.title')}
        description={t('configuration.summary.intro')}
        back={{ href: returnTo, label: t('common.actions.back') }}
      />

      <div className="max-w-2xl space-y-4">
        {restore && (
          <Alert variant="info" role="status" data-testid="restore-note">
            <AlertDescription>
              <p>{t('configuration.summary_schedule.restore_note')}</p>
            </AlertDescription>
          </Alert>
        )}

        <Section title={t('configuration.summary.setting')}>
          <ul className="divide-y">
            {items.map((item, index) => (
              <ChangeRow
                key={`${item.key}-${index}`}
                settingKey={item.key}
                target={item.target}
                current={item.current}
                next={item.next}
                type={item.type}
                clears={item.clears}
                locked={item.locked}
                notes={
                  <>
                    <p>
                      {t('configuration.summary.source')}:{' '}
                      {t(`configuration.source.${sourceKey(item.source)}`)}
                    </p>
                    {item.schools > 0 && (
                      <p>
                        {t('configuration.summary.schools', {
                          count: formatNumber(item.schools),
                        })}
                      </p>
                    )}
                    {item.envWins && (
                      <ChangeWarning>{t('configuration.summary.env_wins_note')}</ChangeWarning>
                    )}
                  </>
                }
              />
            ))}
          </ul>
        </Section>

        <Alert variant="info" role="status">
          <AlertDescription>
            <p>{t(`configuration.summary.route.${route}_note`)}</p>
          </AlertDescription>
        </Alert>

        {blocked && (
          <Alert variant="warning">
            <AlertDescription>
              <p>{t('configuration.summary.two_factor_missing_note')}</p>
            </AlertDescription>
            <AlertActions>
              <Button asChild variant="outline" size="sm">
                <Link href="/akun/verifikasi-dua-langkah">
                  {t('configuration.approvals.two_factor_link')}
                </Link>
              </Button>
            </AlertActions>
          </Alert>
        )}

        <Section title={t('configuration.summary.confirm_title')}>
          <Form
            action="/pengaturan/ringkasan"
            method="post"
            resetOnError={['code']}
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <FormField label={t('configuration.summary.reason')} error={errors.reason}>
                  {(field) => <Textarea {...field} name="reason" maxLength={500} rows={3} />}
                </FormField>
                <TextField
                  label={t('configuration.summary_schedule.label')}
                  hint={t('configuration.summary_schedule.help')}
                  name="starts_at"
                  type="datetime-local"
                  onFocus={(event) => setScheduleBounds(event.currentTarget)}
                  className="max-w-64"
                  error={errors.starts_at}
                  data-testid="starts-at"
                />
                {needsCode && (
                  <TextField
                    label={t('configuration.summary.code')}
                    hint={t('configuration.summary.code_help')}
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={7}
                    required
                    disabled={blocked}
                    className="max-w-48 text-lg tracking-[0.3em] tabular-nums"
                    error={errors.code}
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="submit"
                    disabled={processing || blocked}
                    data-testid="confirm-change"
                  >
                    {route === 'pending_owner'
                      ? t('configuration.summary.send')
                      : t('configuration.summary.apply')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.post('/pengaturan/ringkasan/batal')}
                    disabled={processing}
                    data-testid="cancel-change"
                  >
                    {t('configuration.summary.cancel')}
                  </Button>
                </div>
              </>
            )}
          </Form>
        </Section>
      </div>
    </>
  )
}
