import { useState } from 'react'
import { Link, router } from '@inertiajs/react'
import {
  RequestCard,
  useFormatWhen,
  type ChangeRequest,
  type SettingValue,
} from '~/components/configuration/change_list'
import {
  SettingKeyProvider,
  ValueEditor,
  useFormatSettingValue,
  type SettingTypeView,
} from '~/components/configuration/value_editor'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

/** `Source` of app/configuration/resolve.ts. */
type Source =
  | { kind: 'env'; name: string }
  | { kind: 'default' }
  | { kind: 'value'; level: string; scopeId: number | null }

/** `SchoolSettingView` of app/configuration/changes.ts with its translated name and help. */
type Setting = {
  key: string
  type: SettingTypeView
  current: SettingValue
  source: Source
  ownValue: boolean
  lockedAbove: boolean
  envWins: boolean
  changeBy: 'operator' | 'principal'
  needsPrincipal: boolean
  canChange: boolean
  open: { requestId: number; status: string; startsAt: string | null; mine: boolean } | null
  label: string
  help: string
}

/** `SchoolRequestView` of app/configuration/changes.ts. */
type OpenRequest = ChangeRequest & {
  proposedByUserId: number | null
  canWithdraw: boolean
}

type Props = {
  /** The shared prop: the role the request runs as. */
  role: string | null
  userId: number
  settings: Setting[]
  open: OpenRequest[]
}

/** `configuration.source.<env|default|level>`. */
function sourceKey(source: Source) {
  return source.kind === 'value' ? source.level : source.kind
}

/**
 * Sekolah /pengaturan-sekolah (RS-73 part e, configuration-model §7.1,
 * §7.4, §8, §10): every setting the school can hold with its value in
 * force and where it comes from. "Ubah" opens the value editor; nothing
 * is saved before the Ringkasan perubahan. A row the member cannot
 * change says why (locked above, set by the server, principal only).
 * The open requests (waiting for the principal or scheduled) sit on top
 * with "Tarik usulan" or "Batalkan jadwal" for the proposer, and for
 * the principal on a scheduled one.
 */
export default function SchoolSettings({ role, settings, open }: Props) {
  const t = useT()
  const [editing, setEditing] = useState<Setting | null>(null)
  const [withdrawing, setWithdrawing] = useState<OpenRequest | null>(null)
  const [processing, setProcessing] = useState(false)

  function withdraw(request: OpenRequest) {
    router.post(
      `/pengaturan-sekolah/usulan/${request.id}/tarik`,
      {},
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => {
          setProcessing(false)
          setWithdrawing(null)
        },
      }
    )
  }

  const scheduled = withdrawing?.status === 'scheduled'

  return (
    <>
      <PageHeader
        title={t('configuration.school_settings.title')}
        description={t('configuration.school_settings.intro')}
        actions={
          <div className="flex flex-wrap gap-2">
            {role === 'principal' && (
              <Button asChild variant="outline">
                <Link href="/persetujuan" data-testid="approvals-link">
                  <Icon name="done" size={16} />
                  {t('configuration.school_settings.approvals_link')}
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href="/log-pengaturan" data-testid="log-link">
                <Icon name="activity" size={16} />
                {t('configuration.school_settings.log_link')}
              </Link>
            </Button>
          </div>
        }
      />

      <div className="max-w-3xl space-y-8">
        {open.length > 0 && (
          <section aria-labelledby="open-title" className="space-y-3" data-testid="open-requests">
            <h2 id="open-title" className="text-lg font-bold">
              {t('configuration.school_settings.open_title')}
            </h2>
            <ul className="space-y-3">
              {open.map((request) => (
                <li key={request.id}>
                  <RequestCard
                    request={request}
                    actions={
                      request.canWithdraw ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive-outline"
                          onClick={() => setWithdrawing(request)}
                          data-testid={`withdraw-${request.id}`}
                        >
                          <Icon
                            name={request.status === 'scheduled' ? 'calendar' : 'undo'}
                            size={16}
                          />
                          {request.status === 'scheduled'
                            ? t('configuration.school_settings.cancel_schedule')
                            : t('configuration.school_settings.withdraw')}
                        </Button>
                      ) : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <Section title={t('configuration.school_settings.caption')}>
          {settings.length === 0 ? (
            <EmptyState
              compact
              icon="settings"
              description={t('configuration.school_settings.empty')}
            />
          ) : (
            <ul className="divide-y">
              {settings.map((setting) => (
                <SettingRow
                  key={setting.key}
                  setting={setting}
                  role={role}
                  onEdit={() => setEditing(setting)}
                />
              ))}
            </ul>
          )}
        </Section>
      </div>

      {editing && (
        <EditDialog key={editing.key} setting={editing} onClose={() => setEditing(null)} />
      )}

      <ConfirmDialog
        open={withdrawing !== null}
        onOpenChange={(next) => !next && setWithdrawing(null)}
        title={
          scheduled
            ? t('configuration.school_settings.cancel_schedule_title')
            : t('configuration.school_settings.withdraw_title')
        }
        description={
          scheduled
            ? t('configuration.school_settings.cancel_schedule_description')
            : t('configuration.school_settings.withdraw_description')
        }
        confirmLabel={
          scheduled
            ? t('configuration.school_settings.cancel_schedule')
            : t('configuration.school_settings.withdraw')
        }
        destructive
        processing={processing}
        onConfirm={() => withdrawing && withdraw(withdrawing)}
      />
    </>
  )
}

/** One setting: name, help, value in force, source, why it is read-only, and "Ubah". */
function SettingRow({
  setting,
  role,
  onEdit,
}: {
  setting: Setting
  role: string | null
  onEdit: () => void
}) {
  const t = useT()
  const format = useFormatSettingValue(setting.key)
  const when = useFormatWhen()
  const principalOnly = setting.changeBy === 'principal' && role !== 'principal'
  const editable = setting.canChange && setting.open === null

  return (
    <li
      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
      data-testid={`setting-${setting.key}`}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="font-semibold break-words">{setting.label}</p>
          {setting.help && (
            <p className="mt-0.5 text-sm break-words text-muted-foreground">{setting.help}</p>
          )}
        </div>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="sr-only">{t('configuration.school_settings.current')}: </span>
          <span
            className="max-w-full rounded-md border bg-muted px-2 py-1 font-semibold break-words"
            data-testid={`current-${setting.key}`}
          >
            {format(setting.current, setting.type)}
          </span>
          <StatusChip tone={setting.ownValue ? 'primary' : 'neutral'}>
            {setting.ownValue
              ? t('configuration.school_settings.own_value')
              : `${t('configuration.school_settings.source')}: ${t(`configuration.source.${sourceKey(setting.source)}`)}`}
          </StatusChip>
        </p>
        <div className="space-y-1 text-sm text-muted-foreground">
          {setting.lockedAbove && (
            <Note icon="lock">{t('configuration.school_settings.locked_above')}</Note>
          )}
          {setting.envWins && (
            <Note icon="warning" warning>
              {t('configuration.school_settings.env_wins')}
            </Note>
          )}
          {principalOnly && !setting.lockedAbove && (
            <Note icon="user">{t('configuration.school_settings.principal_only')}</Note>
          )}
          {setting.canChange && setting.needsPrincipal && (
            <Note icon="info">{t('configuration.school_settings.needs_principal')}</Note>
          )}
          {setting.open && (
            <Note icon="calendar">
              {setting.open.status === 'scheduled' && setting.open.startsAt
                ? t('configuration.school_settings.open_scheduled', {
                    when: when(setting.open.startsAt),
                  })
                : t('configuration.school_settings.open_waiting')}
            </Note>
          )}
        </div>
      </div>
      {editable && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onEdit}
          aria-label={`${t('configuration.school_settings.change')} ${setting.label}`}
          data-testid={`edit-${setting.key}`}
        >
          <Icon name="edit" size={16} />
          {t('configuration.school_settings.change')}
        </Button>
      )}
    </li>
  )
}

function Note({
  icon,
  warning = false,
  children,
}: {
  icon: 'lock' | 'warning' | 'user' | 'info' | 'calendar'
  warning?: boolean
  children: string
}) {
  return (
    <p className={warning ? 'flex items-start gap-1.5 text-warning' : 'flex items-start gap-1.5'}>
      <Icon name={icon} size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/**
 * The value editor of one setting in a dialog (a bottom sheet on
 * phones). "Lanjut ke ringkasan" keeps the change as a draft; "Ikuti
 * tingkat di atasnya" removes the school's own value. Neither saves.
 */
function EditDialog({ setting, onClose }: { setting: Setting; onClose: () => void }) {
  const t = useT()
  const [value, setValue] = useState<SettingValue>(setting.current)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function send(item: { key: string; value?: SettingValue; clear?: boolean }) {
    router.post(
      '/pengaturan-sekolah/ubah',
      { items: [item] },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onError: () => setError(t('configuration.refused.invalid_value')),
      }
    )
  }

  return (
    <ResponsiveDialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={setting.label}
      description={setting.help || undefined}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          {setting.ownValue && (
            <Button
              type="button"
              variant="outline"
              disabled={processing}
              onClick={() => send({ key: setting.key, clear: true })}
              data-testid="clear-setting"
            >
              {t('configuration.school_settings.follow_above')}
            </Button>
          )}
          <Button
            type="submit"
            form="setting-form"
            disabled={processing}
            data-testid="review-change"
          >
            {t('configuration.school_settings.review')}
          </Button>
        </>
      }
    >
      <form
        id="setting-form"
        className="max-h-[60vh] space-y-4 overflow-y-auto px-4 pb-2 sm:px-0"
        onSubmit={(event) => {
          event.preventDefault()
          setError(null)
          send({ key: setting.key, value })
        }}
      >
        <SettingKeyProvider settingKey={setting.key}>
          <ValueEditor
            type={setting.type}
            value={value}
            onChange={setValue}
            label={t('configuration.school_settings.new_value')}
          />
        </SettingKeyProvider>
        {setting.ownValue && (
          <p className="text-xs text-muted-foreground">
            {t('configuration.school_settings.follow_above_hint')}
          </p>
        )}
        {error && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>
              <p>{error}</p>
            </AlertDescription>
          </Alert>
        )}
      </form>
    </ResponsiveDialog>
  )
}
