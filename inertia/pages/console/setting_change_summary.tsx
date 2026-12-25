import { Form, Link, router, usePage } from '@inertiajs/react'
import {
  ChangeRow,
  ChangeWarning,
  type FeatureTarget,
  type ItemSubject,
  type RolePower,
  type SettingValue,
  type StaffScope,
  type Target,
} from '~/components/configuration/change_list'
import {
  usePackageItemName,
  usePackageScope,
  useSkipReasonText,
} from '~/components/configuration/package_parts'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber, formatTime, toJakartaDate } from '~/lib/format'
import { formatDate } from '~/lib/dates'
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
 * The start field's default: the time typed on Teks dan istilah (D-583),
 * sent as the `datetime-local` value in WIB or as an ISO date; empty when
 * none was typed.
 */
function startsAtInput(startsAt: string | null) {
  if (!startsAt) return ''
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(startsAt)) return startsAt
  const date = new Date(startsAt)
  return Number.isNaN(date.getTime()) ? '' : wibInput(date)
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
  /** A setting, or a feature switch named by `features.<name>.label`. */
  subject: ItemSubject
  target: Target
  /** A switch item's target (Semua, Paket, Jenjang, Wilayah, Sekolah, Bertahap); null for a setting. */
  featureTarget: FeatureTarget | null
  /** A role power item's cell; absent for other items. */
  rolePower?: RolePower | null
  /** A staff scope item's person, role and named scope (D-580); absent for other items. */
  staffScope?: StaffScope | null
  /** A template item's name as a lang key (D-585); absent for other items. */
  templateName?: string | null
  /** The code default of a Peran sekolah cell (D-690); absent for other items. */
  defaultScope?: string | null
  current: SettingValue
  next: SettingValue
  source: Source
  clears: boolean
  locked: boolean
  envWins: boolean
  schools: number
}

/** Why an item of an imported package did not join the usulan (D-575). */
type SkipReason =
  | 'unknown_key'
  | 'not_portable'
  | 'no_right'
  | 'scope_not_found'
  | 'invalid_value'
  | 'no_change'
  | 'locked_above'
  | 'already_open'
  /** A text whose default on this server differs from the exporting server's (D-583). */
  | 'default_changed'

/** The usulan was built from an imported setting package (RS-73 part f). */
type PackageImport = {
  packageId: number
  /** When the package was exported (ISO). */
  createdAt: string
  /** `APP_ENV` of the server that exported it (`staging` in practice). */
  sourceEnv: string
  skipped: {
    key: string
    scopeCode: string | null
    /** A setting's level, or a switch target's kind. */
    scopeLevel: string
    reason: SkipReason
    /** A switch (D-577), a role power (D-578), a text (D-583) or a template (D-585); absent for a setting. */
    subject?: 'feature' | 'role_power' | 'text' | 'template'
    rolePower?: RolePower | null
  }[]
}

type Props = {
  items: Item[]
  route: Route
  /** The draft brings an older version back (Riwayat versi, §9). */
  restore: boolean
  twoFactorEnabled: boolean
  returnTo: string
  /** Set when the draft comes from Paket pengaturan; it always waits for Pemilik. */
  packageImport?: PackageImport | null
  /** Start time typed with a text on Teks dan istilah (D-583) or a template (D-585); null when none. */
  startsAt?: string | null
}

/**
 * Konsol /pengaturan/ringkasan (RS-73 part b, configuration-model §8):
 * every change of the draft as old → next with its scope, the source
 * it overrides and the schools affected, and what happens next. Pemilik
 * applies it with a fresh authenticator code; other staff send it to
 * Pemilik. "Batal" drops the draft and goes back to the form. An
 * optional start time (WIB, part d §10) schedules the change. A draft
 * from an imported package (part f, D-575) says so and lists the items
 * that were skipped, with the reason.
 */
export default function SettingChangeSummary({
  items,
  route,
  restore,
  twoFactorEnabled,
  returnTo,
  packageImport = null,
  startsAt = null,
}: Props) {
  const t = useT()
  const needsCode = route === 'owner_confirm'
  const blocked = needsCode && !twoFactorEnabled
  const { messages } = usePage().props
  // Text items (D-581) under their own heading where the `texts` messages are loaded.
  const textItemsTitle =
    messages['texts.package.heading'] !== undefined
      ? t('texts.package.heading')
      : t('configuration.summary.setting')
  // Template items (D-585) likewise, where the `templates` messages are loaded.
  const templateItemsTitle =
    messages['templates.package.heading'] !== undefined
      ? t('templates.package.heading')
      : t('configuration.summary.setting')

  return (
    <>
      <PageHeader
        title={t('configuration.summary.title')}
        description={t('configuration.summary.intro')}
        back={{ href: returnTo, label: t('common.actions.back') }}
      />

      <div className="max-w-2xl space-y-4">
        {packageImport && <PackageNotice packageImport={packageImport} />}

        {restore && (
          <Alert variant="info" role="status" data-testid="restore-note">
            <AlertDescription>
              <p>{t('configuration.summary_schedule.restore_note')}</p>
            </AlertDescription>
          </Alert>
        )}

        <Section
          title={
            items.length > 0 && items.every((item) => item.subject === 'feature')
              ? t('configuration.summary.feature_items')
              : items.length > 0 && items.every((item) => item.subject === 'role_power')
                ? t('configuration.summary.role_power_items')
                : items.length > 0 && items.every((item) => item.subject === 'school_role_power')
                  ? t('configuration.summary.school_role_power_items')
                  : items.length > 0 && items.every((item) => item.subject === 'staff_scope')
                    ? t('configuration.summary.staff_scope_items')
                    : items.length > 0 && items.every((item) => item.subject === 'text')
                      ? textItemsTitle
                      : items.length > 0 && items.every((item) => item.subject === 'template')
                        ? templateItemsTitle
                        : t('configuration.summary.setting')
          }
        >
          <ul className="divide-y">
            {items.map((item, index) => (
              <ChangeRow
                key={`${item.key}-${index}`}
                settingKey={item.key}
                subject={item.subject}
                target={item.target}
                featureTarget={item.featureTarget}
                rolePower={item.rolePower}
                staffScope={item.staffScope}
                templateName={item.templateName}
                defaultScope={item.defaultScope}
                current={item.current}
                next={item.next}
                type={item.type}
                clears={item.clears}
                locked={item.locked}
                notes={
                  <>
                    {/* A switch target, a Peran cell or a staff scope holds its own value; its source says nothing more. */}
                    {(item.subject ?? 'setting') === 'setting' && item.source && (
                      <p>
                        {t('configuration.summary.source')}:{' '}
                        {t(`configuration.source.${sourceKey(item.source)}`)}
                      </p>
                    )}
                    {item.schools > 0 && (
                      <p>
                        {t(
                          item.featureTarget?.kind === 'rollout'
                            ? 'configuration.summary.schools_reached'
                            : item.featureTarget?.kind === 'plan'
                              ? 'configuration.summary.schools_reachable'
                              : 'configuration.summary.schools',
                          { count: formatNumber(item.schools) }
                        )}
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
                  hint={t(
                    `configuration.summary_schedule.${route.startsWith('pending') ? 'help' : 'help_at_once'}`
                  )}
                  name="starts_at"
                  type="datetime-local"
                  defaultValue={startsAtInput(startsAt)}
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

/**
 * The usulan comes from a package: where and when it was made, that it
 * waits for Pemilik, and what was left out.
 */
function PackageNotice({ packageImport }: { packageImport: PackageImport }) {
  const t = useT()
  const { messages } = usePage().props
  const itemName = usePackageItemName()
  const packageScope = usePackageScope()
  const skipReason = useSkipReasonText()
  const { skipped, createdAt, sourceEnv } = packageImport
  const source = messages[`setting_packages.summary.source_env.${sourceEnv}`] ?? sourceEnv

  return (
    <>
      <Alert variant="info" icon="packages" role="status" data-testid="package-note">
        <AlertTitle>{t('setting_packages.summary.package_title')}</AlertTitle>
        <AlertDescription>
          <p data-testid="package-origin">
            {t('setting_packages.summary.package_origin_note', {
              source,
              date: formatDate(toJakartaDate(createdAt)),
              time: formatTime(createdAt),
            })}
          </p>
          <p>{t('setting_packages.summary.package_note')}</p>
        </AlertDescription>
      </Alert>

      {skipped.length > 0 && (
        <Section
          title={t('setting_packages.summary.skipped_title')}
          description={t('setting_packages.summary.skipped_intro')}
          actions={
            <span className="text-sm text-muted-foreground tabular-nums">
              {t('setting_packages.summary.skipped_count', {
                count: formatNumber(skipped.length),
              })}
            </span>
          }
        >
          <ul className="divide-y" data-testid="package-skipped">
            {skipped.map((item, index) => {
              const subject = item.subject ?? 'setting'
              const scope = packageScope(subject, item.scopeLevel, null, item.scopeCode)
              return (
                <li
                  key={`${item.key}-${item.scopeCode ?? ''}-${index}`}
                  className="py-3 first:pt-0 last:pb-0"
                >
                  <p className="font-semibold break-words">
                    {itemName(item.key, subject, item.rolePower)}
                  </p>
                  <p className="text-sm break-words">
                    {scope.scope}
                    {scope.code && (
                      <span className="text-muted-foreground tabular-nums"> · {scope.code}</span>
                    )}
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <Icon name="info" size={16} className="mt-0.5 shrink-0" />
                    <span>
                      <span className="sr-only">
                        {t('setting_packages.summary.reason_label')}:{' '}
                      </span>
                      {skipReason(item.reason, subject)}
                    </span>
                  </p>
                </li>
              )
            })}
          </ul>
        </Section>
      )}
    </>
  )
}
