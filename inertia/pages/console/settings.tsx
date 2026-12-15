import { useEffect, useState, type ReactNode } from 'react'
import { Form, Link, usePage } from '@inertiajs/react'
import { ContextSourceBadge, ContextSourceNote } from '~/components/layers/context_source_badge'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import {
  GLOBAL_PARAM,
  consoleContextOf,
  contextHref,
  settingFieldOf,
  type SourceView,
} from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { motionIsReduced } from '~/lib/motion_preference'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/**
 * A value as the page sends it: the plain value, or `{ value, source }`
 * once the page reads the console context (RS-77 part b); the source
 * may also come in `sources[<setting key>]`.
 */
type Field<V> = V | { value: V; source?: RawSource }

/** A source as sent; read by `sourceViewOf`. Kept JSON-shaped for the page props type. */
type RawSource = { [key: string]: string | number | boolean | null }

type Limit = { value: number; starting: number; source?: RawSource }

type Quota = { used: number; quota: number; full: boolean }

type Props = {
  earlyAccess: {
    enabled: Field<boolean>
    /** EARLY_ACCESS in the server env sets the switch; the panel shows it read-only. */
    setByServer: boolean
    quotas: { school: Field<number>; teacher: Field<number> }
    usage: { school: Quota; teacher: Quota }
    invitationsBypassQuota: Field<boolean>
  }
  defaultTrialDays: Field<number>
  trialExtendMaxDays: Field<number>
  signInLimits: { signInPerIp: Limit; examSignInPerSession: Limit }
  can: { manageTrials: boolean }
  /** Sources by setting key, when the values come plain. */
  sources?: Record<string, RawSource>
  /** False outside Nasional: the values show for the context, the forms stay closed (D-588). */
  contextEditable?: boolean
  /** `?cari=<key>` from the palette: that field is scrolled to and highlighted. */
  search?: string | null
}

/** The registry keys of the fields (app/accounts/settings.ts, app/early_access/settings.ts). */
const KEYS = {
  trialDays: 'trial.default_days',
  extendMax: 'trial.extend_max_days',
  signInPerIp: 'limits.sign_in_per_ip',
  examSignIn: 'limits.exam_sign_in_per_session',
  earlyAccess: 'features.early_access',
  bypass: 'early_access.invitations_bypass_quota',
  quota: { school: 'early_access.quota.school', teacher: 'early_access.quota.teacher' },
} as const

/** How long the field found by `?cari=` stays highlighted. */
const HIGHLIGHT_MS = 4000

/**
 * Scrolls to the field of `?cari=<key>`, moves the focus into it and
 * highlights it for a few seconds (palette "Pengaturan", admin-panel.md
 * §4). Under reduced motion the jump is instant.
 */
function useSearchHighlight(search: string | null | undefined) {
  const [highlighted, setHighlighted] = useState<string | null>(null)
  useEffect(() => {
    if (!search) return
    const slot = document.querySelector<HTMLElement>(`[data-setting-key="${CSS.escape(search)}"]`)
    if (!slot) return
    slot.scrollIntoView({ block: 'center', behavior: motionIsReduced() ? 'auto' : 'smooth' })
    slot
      .querySelector<HTMLElement>('input:not([type=hidden]), button')
      ?.focus({ preventScroll: true })
    const show = window.setTimeout(() => setHighlighted(search), 0)
    const hide = window.setTimeout(() => setHighlighted(null), HIGHLIGHT_MS)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [search])
  return highlighted
}

/** A field's frame: its key for `?cari=`, the highlight, and the source badge for the context. */
function SettingSlot({
  settingKey,
  source,
  highlighted,
  className,
  children,
}: {
  settingKey: string
  source: SourceView | null
  highlighted: string | null
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-setting-key={settingKey}
      data-highlighted={highlighted === settingKey || undefined}
      className={cn(
        '-mx-2 space-y-2 rounded-lg px-2 py-1 transition-[background-color,box-shadow] duration-(--duration-slow) ease-standard',
        highlighted === settingKey && 'bg-accent ring-2 ring-primary/60',
        className
      )}
    >
      {source && (
        <div className="flex flex-wrap items-center gap-2">
          <ContextSourceBadge source={source} />
        </div>
      )}
      {children}
      {source && <ContextSourceNote source={source} />}
    </div>
  )
}

/** A value set in the server env cannot be changed from the panel. */
function fixedByServer(source: SourceView | null) {
  return source?.kind === 'env'
}

/** Tells the context picker that this form holds unsaved changes. */
function DirtyMark({ dirty }: { dirty: boolean }) {
  useUnsavedEdits(dirty)
  return null
}

/**
 * Konsol /pengaturan: the default trial length (D-459), the
 * "Tambah hari" limit for Penjualan and Koordinator wilayah (D-481) and
 * the two sign-in limits for schools behind one IP (D-479, D-482), and
 * early access with its two quotas (RS-32, D-498). Each form opens the
 * Ringkasan perubahan before anything is saved (RS-73 part b).
 *
 * RS-77 part b (admin-panel.md §5, D-588): every value shows its source
 * for the console context. Outside Nasional the values are read-only
 * with the note "Nilai untuk konteks ini. Ubah di tingkat Nasional."
 * (`contextEditable`); `?cari=<key>` scrolls to that field and
 * highlights it.
 */
export default function ConsoleSettings({
  earlyAccess,
  defaultTrialDays,
  trialExtendMaxDays,
  signInLimits,
  can,
  sources,
  contextEditable = true,
  search = null,
}: Props) {
  const t = useT()
  const { props, url } = usePage()
  const context = consoleContextOf(props as Record<string, unknown>)
  const editable = can.manageTrials && contextEditable
  const highlighted = useSearchHighlight(search)
  const trial = settingFieldOf<number>(defaultTrialDays, KEYS.trialDays, sources)
  const extend = settingFieldOf<number>(trialExtendMaxDays, KEYS.extendMax, sources)
  const perIp = settingFieldOf<number>(signInLimits.signInPerIp, KEYS.signInPerIp, sources)
  const examSignIn = settingFieldOf<number>(
    signInLimits.examSignInPerSession,
    KEYS.examSignIn,
    sources
  )

  return (
    <>
      <PageHeader title={t('console.settings.title')} />

      {!contextEditable && (
        <Alert variant="info" className="mb-4 max-w-xl" data-testid="context-read-only">
          <AlertDescription>
            <p>{t('nav.context.read_only_note')}</p>
            {context?.globalAllowed && (
              <Link
                href={contextHref(url, GLOBAL_PARAM)}
                className="mt-1 inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t('nav.context.open_global')}
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <EarlyAccessSettings
          settings={earlyAccess}
          editable={editable}
          sources={sources}
          highlighted={highlighted}
        />
        <DaysSetting
          title={t('console.settings.trial_title')}
          description={t('console.settings.trial_intro')}
          action="/pengaturan"
          settingKey={KEYS.trialDays}
          field={trial}
          highlighted={highlighted}
          editable={editable}
        />
        <DaysSetting
          title={t('console.settings.extend_title')}
          description={t('console.settings.extend_intro')}
          action="/pengaturan/batas-tambah-hari"
          settingKey={KEYS.extendMax}
          field={extend}
          highlighted={highlighted}
          editable={editable}
        />
        <Section
          title={t('console.settings.limits_title')}
          description={t('console.settings.limits_intro')}
          className="max-w-xl"
        >
          <div className="space-y-5">
            <LimitSetting
              name="sign_in_per_ip"
              settingKey={KEYS.signInPerIp}
              label={t('console.settings.sign_in_per_ip')}
              hint={t('console.settings.sign_in_per_ip_hint', {
                starting: signInLimits.signInPerIp.starting,
              })}
              field={perIp}
              highlighted={highlighted}
              editable={editable}
            />
            <LimitSetting
              name="exam_sign_in_per_session"
              settingKey={KEYS.examSignIn}
              label={t('console.settings.exam_sign_in_per_session')}
              hint={t('console.settings.exam_sign_in_per_session_hint', {
                starting: signInLimits.examSignInPerSession.starting,
              })}
              field={examSignIn}
              highlighted={highlighted}
              editable={editable}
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
  settingKey,
  label,
  hint,
  field,
  highlighted,
  editable: canEdit,
}: {
  name: string
  settingKey: string
  label: string
  hint: string
  field: { value: number; source: SourceView | null }
  highlighted: string | null
  editable: boolean
}) {
  const t = useT()
  const editable = canEdit && !fixedByServer(field.source)
  const readOnlyHint = useReadOnlyHint()
  return (
    <SettingSlot settingKey={settingKey} source={field.source} highlighted={highlighted}>
      <Form action="/pengaturan/batas-masuk" method="post" className="space-y-3">
        {({ errors, processing, isDirty }) => (
          <>
            <DirtyMark dirty={editable && isDirty} />
            <input type="hidden" name="limit" value={name} />
            <TextField
              label={label}
              name="value"
              type="number"
              inputMode="numeric"
              min={1}
              defaultValue={field.value}
              disabled={!editable}
              required
              error={errors.value}
              hint={editable ? hint : `${hint} ${readOnlyHint}`}
            />
            {editable && (
              <Button type="submit" disabled={processing} data-testid={`save-${name}`}>
                {t('console.settings.review')}
              </Button>
            )}
          </>
        )}
      </Form>
    </SettingSlot>
  )
}

/**
 * Why a field is read-only: outside Nasional the context note, else
 * "Hanya admin yang bisa mengubah pengaturan ini."
 */
function useReadOnlyHint() {
  const t = useT()
  const { props } = usePage()
  const contextEditable = (props as { contextEditable?: boolean }).contextEditable !== false
  return contextEditable ? t('console.settings.read_only') : t('nav.context.read_only_note')
}

/** One logged number-of-days setting with its own form. */
function DaysSetting({
  title,
  description,
  action,
  settingKey,
  field,
  highlighted,
  editable: canEdit,
}: {
  title: string
  description: string
  action: string
  settingKey: string
  field: { value: number; source: SourceView | null }
  highlighted: string | null
  editable: boolean
}) {
  const t = useT()
  const editable = canEdit && !fixedByServer(field.source)
  const readOnlyHint = useReadOnlyHint()
  return (
    <Section title={title} description={description} className="max-w-xl">
      <SettingSlot settingKey={settingKey} source={field.source} highlighted={highlighted}>
        <Form action={action} method="post" className="space-y-3">
          {({ errors, processing, isDirty }) => (
            <>
              <DirtyMark dirty={editable && isDirty} />
              <TextField
                label={t('console.settings.days_label')}
                name="days"
                type="number"
                inputMode="numeric"
                min={1}
                defaultValue={field.value}
                disabled={!editable}
                required
                error={errors.days}
                hint={editable ? undefined : readOnlyHint}
              />
              {editable && (
                <Button type="submit" disabled={processing}>
                  {t('console.settings.review')}
                </Button>
              )}
            </>
          )}
        </Form>
      </SettingSlot>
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
  sources,
  highlighted,
}: {
  settings: Props['earlyAccess']
  editable: boolean
  sources?: Record<string, RawSource>
  highlighted: string | null
}) {
  const t = useT()
  const readOnlyHint = useReadOnlyHint()
  const enabled = settingFieldOf<boolean>(settings.enabled, KEYS.earlyAccess, sources)
  const bypass = settingFieldOf<boolean>(settings.invitationsBypassQuota, KEYS.bypass, sources)
  const quotas = {
    school: settingFieldOf<number>(settings.quotas.school, KEYS.quota.school, sources),
    teacher: settingFieldOf<number>(settings.quotas.teacher, KEYS.quota.teacher, sources),
  }
  const bypassEditable = editable && !fixedByServer(bypass.source)
  return (
    <Section
      title={t('early_access.settings.title')}
      description={t('early_access.settings.intro')}
      className="max-w-xl"
    >
      <div className="space-y-5">
        <SettingSlot
          settingKey={KEYS.earlyAccess}
          source={enabled.source}
          highlighted={highlighted}
        >
          <Form action="/pengaturan/akses-awal" method="post" className="space-y-3">
            {({ processing, isDirty }) => (
              <>
                <DirtyMark dirty={editable && isDirty} />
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
                          defaultChecked={enabled.value === (value === 'on')}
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
                    {t('console.settings.review')}
                  </Button>
                )}
              </>
            )}
          </Form>
        </SettingSlot>
        <SettingSlot
          settingKey={KEYS.bypass}
          source={bypass.source}
          highlighted={highlighted}
          className="border-t pt-5"
        >
          <Form action="/pengaturan/undangan-melewati-kuota" method="post" className="space-y-3">
            {({ processing, isDirty }) => (
              <>
                <DirtyMark dirty={bypassEditable && isDirty} />
                <fieldset disabled={!bypassEditable} aria-describedby="bypass-hint">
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
                          defaultChecked={bypass.value === (value === 'on')}
                          className="size-5"
                        />
                        {t(`early_access.settings.bypass_${value}`)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {bypassEditable && (
                  <Button type="submit" disabled={processing} data-testid="save-invitations-bypass">
                    {t('console.settings.review')}
                  </Button>
                )}
              </>
            )}
          </Form>
        </SettingSlot>
        {(['school', 'teacher'] as const).map((kind) => {
          const hint = t(`early_access.settings.quota_${kind}_hint`, {
            used: settings.usage[kind].used,
          })
          const quotaEditable = editable && !fixedByServer(quotas[kind].source)
          return (
            <SettingSlot
              key={kind}
              settingKey={KEYS.quota[kind]}
              source={quotas[kind].source}
              highlighted={highlighted}
              className="border-t pt-5"
            >
              <Form action="/pengaturan/kuota-akses-awal" method="post" className="space-y-3">
                {({ errors, processing, isDirty }) => (
                  <>
                    <DirtyMark dirty={quotaEditable && isDirty} />
                    <input type="hidden" name="applicant_kind" value={kind} />
                    <TextField
                      label={t(`early_access.settings.quota_${kind}`)}
                      name="quota"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      defaultValue={quotas[kind].value}
                      disabled={!quotaEditable}
                      required
                      error={errors.quota}
                      hint={quotaEditable ? hint : `${hint} ${readOnlyHint}`}
                    />
                    {quotaEditable && (
                      <Button
                        type="submit"
                        disabled={processing}
                        data-testid={`save-quota-${kind}`}
                      >
                        {t('console.settings.review')}
                      </Button>
                    )}
                  </>
                )}
              </Form>
            </SettingSlot>
          )
        })}
      </div>
    </Section>
  )
}
