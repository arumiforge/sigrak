import { useState, type ReactNode } from 'react'
import { Form } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { PasswordField } from '~/components/password_field'
import { Section, SelectField } from '~/components/section'
import { SettingsTabs } from '~/components/settings_tabs'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { formatShortDate } from '~/lib/format'
import { useT } from '~/lib/i18n'

type SecretHint = { set: boolean; last4: string | null }
type MailSource = 'env' | 'console' | 'none'

type Props = {
  mail: {
    source: MailSource
    envMailer: string | null
    saved: boolean
    complete: boolean
    values: {
      host: string
      port: number
      security: 'starttls' | 'tls'
      username: string
      fromAddress: string
      fromName: string
    }
    password: SecretHint
  }
  chatbot: {
    saved: boolean
    baseUrl: string
    model: string
    keys: (SecretHint & { id: string; label: string; addedAt: string })[]
  }
  chatbotMaxKeys: number
  storage: {
    source: MailSource
    envDriver: string | null
    saved: boolean
    complete: boolean
    values: { endpoint: string; region: string; bucket: string }
    accessKeyId: SecretHint
    secretAccessKey: SecretHint
  }
  teamKeys: TeamKeyGroup[]
  teamKeysMax: number
  turnstile: {
    source: MailSource
    active: boolean
    saved: boolean
    values: { enabled: boolean; siteKey: string }
    secretKey: SecretHint
    secretUnreadable?: boolean
  }
  staffEmail: string
  can: { manage: boolean }
}

type TeamKeyGroup = {
  provider: 'gemini' | 'openai_compatible' | 'anthropic'
  testable: boolean
  keys: (SecretHint & { id: string; label: string; baseUrl: string | null; addedAt: string })[]
}

const BASE = '/pengaturan/integrasi'

const sourceTone: Record<MailSource, StatusTone> = {
  env: 'info',
  console: 'success',
  none: 'warning',
}
/** Storage without a bucket still works on the VPS disk: not a warning. */
const storageTone: Record<MailSource, StatusTone> = {
  env: 'info',
  console: 'success',
  none: 'neutral',
}

/**
 * Konsol /pengaturan/integrasi (R2-03, D-431, F-005): mail SMTP, the
 * chatbot provider, storage, Cloudflare Turnstile (D-502) and Tim
 * SIGRAK's AI test keys (several per provider, D-482). Secrets are never sent back to the page, only their
 * last four characters; an empty secret field keeps the saved one.
 * Abilities: `integrations.view` reads, `integrations.manage` (the
 * owner and admin) changes.
 */
export default function ConsoleIntegrations({
  mail,
  chatbot,
  chatbotMaxKeys,
  storage,
  teamKeys,
  teamKeysMax,
  turnstile,
  staffEmail,
  can,
}: Props) {
  const t = useT()
  const readOnly = !can.manage

  return (
    <>
      <PageHeader
        title={t('integrations.title')}
        description={t('integrations.intro')}
        headTitle={t('integrations.head_title')}
      >
        {readOnly && (
          <p className="mt-2 text-sm text-muted-foreground">{t('integrations.read_only')}</p>
        )}
      </PageHeader>
      <SettingsTabs />

      <div className="max-w-3xl space-y-4">
        <Section
          title={t('integrations.mail.title')}
          description={t('integrations.mail.intro')}
          actions={
            <StatusChip tone={sourceTone[mail.source]} icon>
              {t(`integrations.mail.sources.${mail.source}`)}
            </StatusChip>
          }
        >
          {mail.source === 'env' && (
            <Note>{t('integrations.mail.env_note', { mailer: mail.envMailer ?? '' })}</Note>
          )}
          {mail.source === 'none' && <Note>{t('integrations.mail.none_note')}</Note>}

          <Form
            action={`${BASE}/email`}
            method="post"
            options={{ preserveScroll: true }}
            resetOnSuccess={['password']}
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <TextField
                    label={t('integrations.mail.host')}
                    name="host"
                    defaultValue={mail.values.host}
                    hint={t('integrations.mail.host_hint')}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.host}
                  />
                  <TextField
                    label={t('integrations.mail.port')}
                    name="port"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={65535}
                    defaultValue={mail.values.port}
                    disabled={readOnly}
                    required
                    error={errors.port}
                  />
                </div>
                <SelectField
                  label={t('integrations.mail.security')}
                  name="security"
                  defaultValue={mail.values.security}
                  options={[
                    { value: 'starttls', label: t('integrations.mail.security_starttls') },
                    { value: 'tls', label: t('integrations.mail.security_tls') },
                  ]}
                  disabled={readOnly}
                  error={errors.security}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label={t('integrations.mail.username')}
                    name="username"
                    defaultValue={mail.values.username}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.username}
                  />
                  <PasswordField
                    label={t('integrations.mail.password')}
                    name="password"
                    autoComplete="new-password"
                    disabled={readOnly}
                    required={!mail.password.set}
                    hint={<SecretHintText hint={mail.password} />}
                    error={errors.password}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label={t('integrations.mail.from_address')}
                    name="from_address"
                    type="email"
                    defaultValue={mail.values.fromAddress}
                    disabled={readOnly}
                    required
                    error={errors.from_address}
                  />
                  <TextField
                    label={t('integrations.mail.from_name')}
                    name="from_name"
                    defaultValue={mail.values.fromName}
                    disabled={readOnly}
                    required
                    error={errors.from_name}
                  />
                </div>
                {can.manage && (
                  <Button type="submit" disabled={processing}>
                    {t('integrations.save')}
                  </Button>
                )}
              </>
            )}
          </Form>

          {can.manage && (
            <div className="mt-6 flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-start sm:justify-between">
              <Form action={`${BASE}/email/uji`} method="post" options={{ preserveScroll: true }}>
                {({ processing }) => (
                  <div>
                    <Button type="submit" variant="outline" disabled={processing}>
                      {t('integrations.mail.test')}
                    </Button>
                    <p className="mt-1.5 text-xs break-words text-muted-foreground">
                      {t('integrations.mail.test_hint', { email: staffEmail })}
                    </p>
                  </div>
                )}
              </Form>
              {mail.saved && <ClearButton integration="mail" name={t('integrations.mail.title')} />}
            </div>
          )}
        </Section>

        <Section
          title={t('integrations.chatbot.title')}
          description={t('integrations.chatbot.intro')}
        >
          <Form
            action={`${BASE}/chatbot`}
            method="post"
            options={{ preserveScroll: true }}
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <TextField
                    label={t('integrations.chatbot.base_url')}
                    name="base_url"
                    type="url"
                    defaultValue={chatbot.baseUrl}
                    hint={t('integrations.chatbot.base_url_hint')}
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.base_url}
                  />
                  <TextField
                    label={t('integrations.chatbot.model')}
                    name="model"
                    defaultValue={chatbot.model}
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.model}
                  />
                </div>
                {can.manage && (
                  <Button type="submit" disabled={processing}>
                    {t('integrations.save')}
                  </Button>
                )}
              </>
            )}
          </Form>

          <h3 className="mt-6 border-t pt-4 font-bold">{t('integrations.chatbot.keys_title')}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('integrations.chatbot.keys_intro', { max: chatbotMaxKeys })}
          </p>
          {chatbot.keys.length === 0 ? (
            <p className="mt-3 text-muted-foreground">{t('integrations.chatbot.no_keys')}</p>
          ) : (
            <ol className="mt-3 divide-y rounded-md border">
              {chatbot.keys.map((key, index) => (
                <li
                  key={key.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2"
                  data-testid="chatbot-key"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold break-words">
                      {index + 1}. {key.label}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <SecretHintText hint={key} keepHint={false} /> ·{' '}
                      {t('integrations.chatbot.added_on', { date: formatShortDate(key.addedAt) })}
                    </p>
                  </div>
                  {can.manage && (
                    <ConfirmAction
                      action={`${BASE}/chatbot/kunci/${key.id}/hapus`}
                      label={t('integrations.chatbot.remove_key')}
                      ariaLabel={t('integrations.chatbot.remove_key_label', { label: key.label })}
                      variant="ghost"
                      size="sm"
                      title={t('integrations.chatbot.remove_title', { label: key.label })}
                      description={t('integrations.chatbot.remove_body')}
                      confirmLabel={t('integrations.chatbot.remove_confirm', { label: key.label })}
                    />
                  )}
                </li>
              ))}
            </ol>
          )}

          {can.manage && chatbot.keys.length < chatbotMaxKeys && (
            <Form
              action={`${BASE}/chatbot/kunci`}
              method="post"
              options={{ preserveScroll: true }}
              resetOnSuccess
              className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:items-start"
            >
              {({ errors, processing }) => (
                <>
                  <TextField
                    label={t('integrations.chatbot.key_label')}
                    name="label"
                    maxLength={60}
                    required
                    error={errors.label}
                  />
                  <PasswordField
                    label={t('integrations.chatbot.key_secret')}
                    name="secret"
                    autoComplete="off"
                    required
                    error={errors.secret}
                  />
                  <Button type="submit" variant="outline" className="sm:mt-7" disabled={processing}>
                    {t('integrations.chatbot.add_key')}
                  </Button>
                </>
              )}
            </Form>
          )}
          {can.manage && chatbot.saved && (
            <div className="mt-6 border-t pt-4">
              <ClearButton integration="chatbot" name={t('integrations.chatbot.title')} />
            </div>
          )}
        </Section>

        <Section
          title={t('integrations.storage.title')}
          description={t('integrations.storage.intro')}
          actions={
            <StatusChip tone={storageTone[storage.source]} icon>
              {t(`integrations.storage.sources.${storage.source}`)}
            </StatusChip>
          }
        >
          {storage.source === 'env' && (
            <Note>{t('integrations.storage.env_note', { driver: storage.envDriver ?? '' })}</Note>
          )}
          <Form
            action={`${BASE}/penyimpanan`}
            method="post"
            options={{ preserveScroll: true }}
            resetOnSuccess={['access_key_id', 'secret_access_key']}
            className="space-y-4"
          >
            {({ errors, processing }) => (
              <>
                <TextField
                  label={t('integrations.storage.endpoint')}
                  name="endpoint"
                  type="url"
                  defaultValue={storage.values.endpoint}
                  hint={t('integrations.storage.endpoint_hint')}
                  spellCheck={false}
                  disabled={readOnly}
                  required
                  error={errors.endpoint}
                />
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <TextField
                    label={t('integrations.storage.region')}
                    name="region"
                    defaultValue={storage.values.region}
                    hint={t('integrations.storage.region_hint')}
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.region}
                  />
                  <TextField
                    label={t('integrations.storage.bucket')}
                    name="bucket"
                    defaultValue={storage.values.bucket}
                    spellCheck={false}
                    disabled={readOnly}
                    required
                    error={errors.bucket}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <PasswordField
                    label={t('integrations.storage.access_key_id')}
                    name="access_key_id"
                    autoComplete="off"
                    disabled={readOnly}
                    required={!storage.accessKeyId.set}
                    hint={<SecretHintText hint={storage.accessKeyId} />}
                    error={errors.access_key_id}
                  />
                  <PasswordField
                    label={t('integrations.storage.secret_access_key')}
                    name="secret_access_key"
                    autoComplete="off"
                    disabled={readOnly}
                    required={!storage.secretAccessKey.set}
                    hint={<SecretHintText hint={storage.secretAccessKey} />}
                    error={errors.secret_access_key}
                  />
                </div>
                {can.manage && (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button type="submit" disabled={processing}>
                      {t('integrations.save')}
                    </Button>
                    {storage.saved && (
                      <ClearButton integration="storage" name={t('integrations.storage.title')} />
                    )}
                  </div>
                )}
              </>
            )}
          </Form>
        </Section>

        <TurnstileSection settings={turnstile} readOnly={readOnly} canManage={can.manage} />

        <TeamKeysSection groups={teamKeys} max={teamKeysMax} canManage={can.manage} />
      </div>
    </>
  )
}

/**
 * Cloudflare Turnstile on the sign-in pages and the early-access forms
 * (D-502). Env wins when set ("Diatur oleh server", read-only); the
 * secret key is never sent back, only its last four characters.
 */
function TurnstileSection({
  settings,
  readOnly,
  canManage,
}: {
  settings: Props['turnstile']
  readOnly: boolean
  canManage: boolean
}) {
  const t = useT()
  const fromEnv = settings.source === 'env'
  const locked = readOnly || fromEnv
  return (
    <Section
      title={t('integrations.turnstile.title')}
      description={t('integrations.turnstile.intro')}
      actions={
        <span className="flex flex-wrap gap-2">
          <StatusChip tone={sourceTone[settings.source]} icon>
            {t(`integrations.turnstile.sources.${settings.source}`)}
          </StatusChip>
          <StatusChip tone={settings.active ? 'success' : 'neutral'}>
            {settings.active
              ? t('integrations.turnstile.active')
              : t('integrations.turnstile.inactive')}
          </StatusChip>
        </span>
      }
    >
      {fromEnv && <Note>{t('integrations.turnstile.env_note')}</Note>}
      {settings.secretUnreadable && <Note>{t('integrations.turnstile.secret_unreadable')}</Note>}
      <Form
        action={`${BASE}/turnstile`}
        method="post"
        options={{ preserveScroll: true }}
        resetOnSuccess={['secret_key']}
        className="space-y-4"
      >
        {({ errors, processing }) => (
          <>
            <fieldset disabled={locked}>
              <legend className="text-sm font-semibold">
                {t('integrations.turnstile.enabled')}
              </legend>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('integrations.turnstile.on_hint')}
              </p>
              <div className="mt-1 space-y-1">
                {(['on', 'off'] as const).map((value) => (
                  <label key={value} className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="enabled"
                      value={value}
                      defaultChecked={settings.values.enabled === (value === 'on')}
                      className="size-5"
                    />
                    {t(`integrations.turnstile.${value}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label={t('integrations.turnstile.site_key')}
                name="site_key"
                defaultValue={settings.values.siteKey}
                hint={t('integrations.turnstile.site_key_hint')}
                spellCheck={false}
                autoComplete="off"
                disabled={locked}
                required
                error={errors.site_key}
              />
              <PasswordField
                label={t('integrations.turnstile.secret_key')}
                name="secret_key"
                autoComplete="off"
                disabled={locked}
                required={!settings.secretKey.set}
                hint={<SecretHintText hint={settings.secretKey} />}
                error={errors.secret_key}
              />
            </div>
            {canManage && !fromEnv && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button type="submit" disabled={processing}>
                  {t('integrations.save')}
                </Button>
                {settings.saved && (
                  <ClearButton integration="turnstile" name={t('integrations.turnstile.title')} />
                )}
              </div>
            )}
          </>
        )}
      </Form>
    </Section>
  )
}

/** Tim SIGRAK's AI test keys per provider; only providers with an adapter have a test button. */
function TeamKeysSection({
  groups,
  max,
  canManage,
}: {
  groups: TeamKeyGroup[]
  max: number
  canManage: boolean
}) {
  const t = useT()
  const [provider, setProvider] = useState<TeamKeyGroup['provider']>('gemini')
  const providerName = (value: string) => t(`integrations.team_key.providers.${value}`)

  return (
    <Section
      title={t('integrations.team_key.title')}
      description={t('integrations.team_key.intro', { max })}
    >
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.provider} data-testid={`team-keys-${group.provider}`}>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold">{providerName(group.provider)}</h3>
              <StatusChip tone={group.testable ? 'success' : 'neutral'}>
                {group.testable
                  ? t('integrations.team_key.testable')
                  : t('integrations.team_key.not_testable_chip')}
              </StatusChip>
            </div>
            {!group.testable && (
              <p className="mt-1 text-sm text-muted-foreground">
                {t('integrations.team_key.not_testable_note')}
              </p>
            )}
            {group.keys.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {t('integrations.team_key.no_keys')}
              </p>
            ) : (
              <ol className="mt-2 divide-y rounded-md border">
                {group.keys.map((key, index) => (
                  <li
                    key={key.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2"
                    data-testid="team-key"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold break-words">
                        {index + 1}. {key.label}
                      </p>
                      <p className="text-sm break-words text-muted-foreground">
                        <SecretHintText hint={key} keepHint={false} />
                        {key.baseUrl ? ` · ${key.baseUrl}` : ''} ·{' '}
                        {t('integrations.team_key.added_on', {
                          date: formatShortDate(key.addedAt),
                        })}
                      </p>
                    </div>
                    {canManage && group.testable && (
                      <Form
                        action={`${BASE}/kunci-ai/${key.id}/uji`}
                        method="post"
                        options={{ preserveScroll: true }}
                      >
                        {({ processing }) => (
                          <Button
                            type="submit"
                            variant="outline"
                            size="sm"
                            disabled={processing}
                            aria-label={t('integrations.team_key.test_label', { label: key.label })}
                          >
                            {t('integrations.team_key.test')}
                          </Button>
                        )}
                      </Form>
                    )}
                    {canManage && (
                      <ConfirmAction
                        action={`${BASE}/kunci-ai/${key.id}/hapus`}
                        label={t('integrations.team_key.remove_key')}
                        ariaLabel={t('integrations.team_key.remove_key_label', {
                          label: key.label,
                        })}
                        variant="ghost"
                        size="sm"
                        title={t('integrations.team_key.remove_title', { label: key.label })}
                        description={t('integrations.team_key.remove_body')}
                        confirmLabel={t('integrations.team_key.remove_confirm', {
                          label: key.label,
                        })}
                      />
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </div>

      {canManage && (
        <Form
          action={`${BASE}/kunci-ai`}
          method="post"
          options={{ preserveScroll: true }}
          resetOnSuccess={['label', 'secret', 'base_url']}
          className="mt-6 space-y-4 border-t pt-4"
        >
          {({ errors, processing }) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label={t('integrations.team_key.provider')}
                  name="provider"
                  defaultValue={provider}
                  onChange={(value) => setProvider(value as TeamKeyGroup['provider'])}
                  options={groups.map((group) => ({
                    value: group.provider,
                    label: providerName(group.provider),
                  }))}
                  error={errors.provider}
                />
                <TextField
                  label={t('integrations.team_key.label')}
                  name="label"
                  maxLength={60}
                  required
                  error={errors.label}
                />
              </div>
              <PasswordField
                label={t('integrations.team_key.secret')}
                name="secret"
                autoComplete="off"
                required
                error={errors.secret}
              />
              {provider === 'openai_compatible' && (
                <TextField
                  label={t('integrations.team_key.base_url')}
                  name="base_url"
                  type="url"
                  hint={t('integrations.team_key.base_url_hint')}
                  spellCheck={false}
                  required
                  error={errors.base_url}
                />
              )}
              <Button type="submit" variant="outline" disabled={processing}>
                {t('integrations.team_key.add_key')}
              </Button>
            </>
          )}
        </Form>
      )}
    </Section>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mb-4 rounded-md bg-background px-3 py-2 text-sm">{children}</p>
}

/** "Tersimpan, berakhiran 1a2b. Kosongkan jika tidak ingin mengganti." or "Belum diisi." */
function SecretHintText({ hint, keepHint = true }: { hint: SecretHint; keepHint?: boolean }) {
  const t = useT()
  if (!hint.set) return <>{t('integrations.secret_none')}</>
  const saved = hint.last4
    ? t('integrations.secret_set', { last4: hint.last4 })
    : t('integrations.secret_set_short')
  return <>{keepHint ? `${saved} ${t('integrations.secret_keep')}` : saved}</>
}

function ClearButton({ integration, name }: { integration: string; name: string }) {
  const t = useT()
  return (
    <ConfirmAction
      action={`${BASE}/${integration}/kosongkan`}
      label={t('integrations.clear')}
      ariaLabel={t('integrations.clear_label', { name })}
      variant="ghost"
      title={t('integrations.clear_title', { name })}
      description={t('integrations.clear_body')}
      confirmLabel={t('integrations.clear_confirm')}
    />
  )
}
