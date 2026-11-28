import { Form } from '@inertiajs/react'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { SettingsTabs } from '~/components/settings_tabs'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

type Limit = { value: number; min: number; max: number; starting: number }

type Props = {
  defaultTrialDays: number
  trialExtendMaxDays: number
  signInLimits: { signInPerIp: Limit; examSignInPerSession: Limit }
  can: { manageTrials: boolean }
}

/**
 * Konsol /pengaturan: the default trial length (D-459), the
 * "Tambah hari" limit for Penjualan and Koordinator wilayah (D-481) and
 * the two sign-in limits for schools behind one IP (D-479, D-482).
 */
export default function ConsoleSettings({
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
