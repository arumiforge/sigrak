import { Form } from '@inertiajs/react'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { SettingsTabs } from '~/components/settings_tabs'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

type Limit = { value: number; min: number; max: number; starting: number }

type Quota = { used: number; quota: number; full: boolean }

type Props = {
  earlyAccess: {
    enabled: boolean
    /** EARLY_ACCESS in the server env sets the switch; the panel shows it read-only. */
    setByServer: boolean
    quotas: { school: number; teacher: number }
    usage: { school: Quota; teacher: Quota }
    range: { min: number; max: number }
    invitationsBypassQuota: boolean
  }
  defaultTrialDays: number
  trialExtendMaxDays: number
  signInLimits: { signInPerIp: Limit; examSignInPerSession: Limit }
  can: { manageTrials: boolean }
}

/**
 * Konsol /pengaturan: the default trial length (D-459), the
 * "Tambah hari" limit for Penjualan and Koordinator wilayah (D-481) and
 * the two sign-in limits for schools behind one IP (D-479, D-482), and
 * early access with its two quotas (RS-32, D-498).
 */
export default function ConsoleSettings({
  earlyAccess,
  defaultTrialDays,
  trialExtendMaxDays,
  signInLimits,
  can,
}: Props) {
  const t = useT()

  return (
    <>
      <PageHeader title={t('console.settings.title')} />
      <SettingsTabs />

      <div className="space-y-4">
        <EarlyAccessSettings settings={earlyAccess} editable={can.manageTrials} />
        <DaysSetting
          title={t('console.settings.trial_title')}
          description={t('console.settings.trial_intro')}
          action="/pengaturan"
          value={defaultTrialDays}
          editable={can.manageTrials}
        />
        <DaysSetting
          title={t('console.settings.extend_title')}
          description={t('console.settings.extend_intro')}
          action="/pengaturan/batas-tambah-hari"
          value={trialExtendMaxDays}
          editable={can.manageTrials}
        />
        <Section
          title={t('console.settings.limits_title')}
          description={t('console.settings.limits_intro')}
          className="max-w-xl"
        >
          <div className="space-y-5">
            <LimitSetting
              name="sign_in_per_ip"
              label={t('console.settings.sign_in_per_ip')}
              hint={t('console.settings.sign_in_per_ip_hint', {
                starting: signInLimits.signInPerIp.starting,
              })}
              limit={signInLimits.signInPerIp}
              editable={can.manageTrials}
            />
            <LimitSetting
              name="exam_sign_in_per_session"
              label={t('console.settings.exam_sign_in_per_session')}
              hint={t('console.settings.exam_sign_in_per_session_hint', {
                starting: signInLimits.examSignInPerSession.starting,
              })}
              limit={signInLimits.examSignInPerSession}
              editable={can.manageTrials}
            />
          </div>
        </Section>
      </div>
    </>
  )
}

/** One logged sign-in limit with its own form (D-482). */
function LimitSetting({
  name,
  label,
  hint,
  limit,
  editable,
}: {
  name: string
  label: string
  hint: string
  limit: Limit
  editable: boolean
}) {
  const t = useT()
  return (
    <Form action="/pengaturan/batas-masuk" method="post" className="space-y-3">
      {({ errors, processing }) => (
        <>
          <input type="hidden" name="limit" value={name} />
          <TextField
            label={label}
            name="value"
            type="number"
            inputMode="numeric"
            min={limit.min}
            max={limit.max}
            defaultValue={limit.value}
            disabled={!editable}
            required
            error={errors.value}
            hint={editable ? hint : `${hint} ${t('console.settings.read_only')}`}
          />
          {editable && (
            <Button type="submit" disabled={processing} data-testid={`save-${name}`}>
              {t('console.settings.save')}
            </Button>
          )}
        </>
      )}
    </Form>
  )
}

/** One logged number-of-days setting with its own form. */
function DaysSetting({
  title,
  description,
  action,
  value,
  editable,
}: {
  title: string
  description: string
  action: string
  value: number
  editable: boolean
}) {
  const t = useT()
  return (
    <Section title={title} description={description} className="max-w-xl">
      <Form action={action} method="post" className="space-y-3">
        {({ errors, processing }) => (
          <>
            <TextField
              label={t('console.settings.days_label')}
              name="days"
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              defaultValue={value}
              disabled={!editable}
              required
              error={errors.days}
              hint={editable ? undefined : t('console.settings.read_only')}
            />
            {editable && (
              <Button type="submit" disabled={processing}>
                {t('console.settings.save')}
              </Button>
            )}
          </>
        )}
      </Form>
    </Section>
  )
}

/**
 * Early access on or off, whether invitations may pass the quota
 * (D-502) and the two quotas, each its own logged form (RS-32).
 */
function EarlyAccessSettings({
  settings,
  editable,
}: {
  settings: Props['earlyAccess']
  editable: boolean
}) {
  const t = useT()
  return (
    <Section
      title={t('early_access.settings.title')}
      description={t('early_access.settings.intro')}
      className="max-w-xl"
    >
      <div className="space-y-5">
        <Form action="/pengaturan/akses-awal" method="post" className="space-y-3">
          {({ processing }) => (
            <>
              <fieldset
                disabled={!editable || settings.setByServer}
                aria-describedby={settings.setByServer ? 'early-access-server-hint' : undefined}
              >
                <legend className="text-sm font-semibold">
                  {t('early_access.settings.switch_label')}
                </legend>
                <div className="mt-1 space-y-1">
                  {(['on', 'off'] as const).map((value) => (
                    <label key={value} className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="enabled"
                        value={value}
                        defaultChecked={settings.enabled === (value === 'on')}
                        className="size-5"
                      />
                      {t(`early_access.settings.${value}`)}
                    </label>
                  ))}
                </div>
              </fieldset>
              {settings.setByServer && (
                <p id="early-access-server-hint" className="text-sm text-muted-foreground">
                  {t('early_access.settings.set_by_server')}
                </p>
              )}
              {editable && !settings.setByServer && (
                <Button type="submit" disabled={processing} data-testid="save-early-access">
                  {t('console.settings.save')}
                </Button>
              )}
            </>
          )}
        </Form>
        <Form
          action="/pengaturan/undangan-melewati-kuota"
          method="post"
          className="space-y-3 border-t pt-5"
        >
          {({ processing }) => (
            <>
              <fieldset disabled={!editable} aria-describedby="bypass-hint">
                <legend className="text-sm font-semibold">
                  {t('early_access.settings.bypass_label')}
                </legend>
                <p id="bypass-hint" className="mt-1 text-xs text-muted-foreground">
                  {t('early_access.settings.bypass_hint')}
                </p>
                <div className="mt-1 space-y-1">
                  {(['off', 'on'] as const).map((value) => (
                    <label key={value} className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="bypass"
                        value={value}
                        defaultChecked={settings.invitationsBypassQuota === (value === 'on')}
                        className="size-5"
                      />
                      {t(`early_access.settings.bypass_${value}`)}
                    </label>
                  ))}
                </div>
              </fieldset>
              {editable && (
                <Button type="submit" disabled={processing} data-testid="save-invitations-bypass">
                  {t('console.settings.save')}
                </Button>
              )}
            </>
          )}
        </Form>
        {(['school', 'teacher'] as const).map((kind) => (
          <Form
            key={kind}
            action="/pengaturan/kuota-akses-awal"
            method="post"
            className="space-y-3 border-t pt-5"
          >
            {({ errors, processing }) => (
              <>
                <input type="hidden" name="applicant_kind" value={kind} />
                <TextField
                  label={t(`early_access.settings.quota_${kind}`)}
                  name="quota"
                  type="number"
                  inputMode="numeric"
                  min={settings.range.min}
                  max={settings.range.max}
                  defaultValue={settings.quotas[kind]}
                  disabled={!editable}
                  required
                  error={errors.quota}
                  hint={
                    editable
                      ? t(`early_access.settings.quota_${kind}_hint`, {
                          used: settings.usage[kind].used,
                        })
                      : `${t(`early_access.settings.quota_${kind}_hint`, { used: settings.usage[kind].used })} ${t('console.settings.read_only')}`
                  }
                />
                {editable && (
                  <Button type="submit" disabled={processing} data-testid={`save-quota-${kind}`}>
                    {t('console.settings.save')}
                  </Button>
                )}
              </>
            )}
          </Form>
        ))}
      </div>
    </Section>
  )
}
