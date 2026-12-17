import { memo, useId } from 'react'
import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import {
  SettingKeyProvider,
  ValueEditor,
  useFormatSettingValue,
  type SettingTypeView,
} from '~/components/configuration/value_editor'
import type { SettingValue } from '~/components/configuration/change_list'
import { Icon, type IconName } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { StatusChip } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import type { SourceLevel, SourceView } from '~/lib/console_context'
import { formatDate } from '~/lib/dates'
import { toJakartaDate } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'
import {
  schoolEditChanges,
  schoolEditable,
  schoolReasonOf,
  type SchoolEdit,
  type SchoolField,
  type SchoolReason,
} from './school_draft'
import type { JsonValue } from './settings_draft'

/** Card actions wrap their label on a phone instead of running past the card. */
const ACTION_BUTTON =
  'h-auto min-h-11 shrink whitespace-normal py-2 text-start md:h-auto md:min-h-9'

const LEVELS: readonly SourceLevel[] = ['global', 'province', 'regency', 'district', 'school']

/**
 * The source badge of a school setting in the words of the console
 * (admin-panel.md §5): "Diatur sekolah", "Ikut Nasional", "Ikut tingkat
 * kabupaten/kota", "Dikunci oleh Nasional", "Bawaan SIGRAK", "Diatur di
 * server". A lock above wins over the school's own value, since that
 * value has no effect then.
 */
export function schoolSourceViewOf(field: SchoolField, ownLabel: string): SourceView {
  const { source } = field
  if (source.kind === 'env') return { kind: 'env', name: null, here: false, label: '' }
  const level =
    source.kind === 'value' && LEVELS.includes(source.level as SourceLevel)
      ? (source.level as SourceLevel)
      : null
  if (field.lockedAbove && level && level !== 'school') {
    return {
      kind: 'value',
      level,
      scopeId: source.kind === 'value' ? source.scopeId : null,
      scopeName: null,
      locked: true,
      here: false,
      label: '',
    }
  }
  if (field.ownValue) {
    return {
      kind: 'value',
      level: 'school',
      scopeId: null,
      scopeName: null,
      locked: false,
      here: true,
      label: ownLabel,
    }
  }
  if (!level) return { kind: 'default', here: false, label: '' }
  return {
    kind: 'value',
    level,
    scopeId: source.kind === 'value' ? source.scopeId : null,
    scopeName: null,
    locked: false,
    here: false,
    label: '',
  }
}

const REASON_ICON: Record<SchoolReason, IconName> = {
  locked_above: 'lock',
  principal_only: 'user',
  already_open: 'inbox',
  not_allowed: 'lock',
}

/** An ISO instant as its WIB date, "13 Desember 2026". */
const dateOf = (iso: string) => formatDate(toJakartaDate(iso))

/** Request statuses with their own chip text (`configuration.status.*`). */
const OPEN_CHIP_STATUSES = new Set(['pending_principal', 'pending_owner', 'approved', 'scheduled'])

/**
 * The chip status of an open request: who it waits for ("Menunggu
 * kepala sekolah", "Menunggu Pemilik") or that it is approved; an
 * unknown status reads as waiting.
 */
function openChipStatus(status: string) {
  return OPEN_CHIP_STATUSES.has(status) ? status : 'pending_owner'
}

/**
 * One setting of Pengaturan sekolah (admin-panel.md §7 and §16, D-593):
 * label, help, source badge, the control (or the value in force),
 * "Bawaan SIGRAK", the chip of an open request with its proposed value
 * and "Lihat usulan", the reason a field is read-only (locked above,
 * principal only, an open request), and the actions its state allows:
 * "Atur untuk sekolah ini" on a value that follows the level above,
 * "Ikuti tingkat di atasnya" on the school's own value. Nothing saves
 * here; edits collect in the sticky bar.
 */
export const SchoolSettingCard = memo(function SchoolSettingCardView({
  field,
  edit,
  role,
  problem,
  serverError,
  highlighted,
  proposed,
  requestHref,
  onEdit,
}: {
  field: SchoolField
  edit: SchoolEdit | undefined
  role: string | null
  problem: string | null
  serverError: string | null
  highlighted: boolean
  /** The value the open request proposes, when it is known. */
  proposed: { value: JsonValue | null; clears: boolean } | null
  /** Where "Lihat usulan" goes: Persetujuan for the principal, else the request on this page. */
  requestHref: string | null
  onEdit: (key: string, edit: SchoolEdit | undefined) => void
}) {
  const t = useT()
  const id = useId()
  const format = useFormatSettingValue(field.key)
  const editable = schoolEditable(field)
  const reason = schoolReasonOf(field, role)
  // An open request the school cannot see or withdraw: Tim SIGRAK's change from the console.
  const openFromAbove =
    field.open !== null && requestHref === null && field.open.status !== 'pending_principal'
  const changed = schoolEditChanges(field, edit)
  const clearing = editable && edit?.mode === 'clear'
  const setting = editable && edit?.mode === 'set'
  const open = editable && !clearing && (field.ownValue || setting)
  const value = (edit?.mode === 'set' ? edit.value : field.current) as SettingValue
  const error = problem ?? serverError
  const labelId = `${id}-label`
  const errorId = `${id}-error`
  const type = field.type as unknown as SettingTypeView

  const sourceView = schoolSourceViewOf(field, t('configuration.school_settings.own_value'))

  return (
    <article
      data-setting-key={field.key}
      data-highlighted={highlighted || undefined}
      data-changed={changed || undefined}
      aria-labelledby={labelId}
      className={cn(
        'scroll-mt-32 space-y-3 rounded-xl border bg-card p-4 shadow-xs transition-[background-color,box-shadow,border-color] duration-(--duration-slow) ease-standard sm:p-5',
        changed && 'border-primary/50',
        highlighted && 'bg-accent ring-2 ring-primary/60'
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-60 space-y-1">
          <h3 id={labelId} className="text-base leading-snug font-semibold break-words">
            {field.label}
          </h3>
          {field.help && <p className="text-sm text-muted-foreground">{field.help}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {changed && (
            <StatusChip tone="primary" icon="edit">
              {t('settings_editor.field.unsaved')}
            </StatusChip>
          )}
          <ContextSourceBadge source={sourceView} />
        </div>
      </div>

      {open ? (
        <div className="space-y-1.5">
          <SettingKeyProvider settingKey={field.key}>
            <ValueEditor
              type={type}
              value={value}
              onChange={(next) => onEdit(field.key, { mode: 'set', value: next as JsonValue })}
              label={t('settings_editor.school.value_label')}
              // The message below is tied to the control (aria-invalid, aria-describedby).
              errorId={error ? errorId : undefined}
            />
          </SettingKeyProvider>
          {error && (
            <p id={errorId} className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <p
          className={cn(
            'text-lg font-semibold break-words tabular-nums',
            clearing && 'text-muted-foreground line-through'
          )}
          data-testid="setting-value"
        >
          {format(field.current as SettingValue, type)}
        </p>
      )}

      {field.defaultText !== null && (
        <p className="text-sm text-muted-foreground">
          {t('settings_editor.field.default', { value: field.defaultText })}
        </p>
      )}

      {field.open && (
        <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="setting-pending">
          <StatusChip tone={field.open.status === 'scheduled' ? 'primary' : 'info'} icon="calendar">
            {field.open.status === 'scheduled' && field.open.startsAt
              ? t('settings_editor.pending.scheduled', { date: dateOf(field.open.startsAt) })
              : t(`configuration.status.${openChipStatus(field.open.status)}`)}
          </StatusChip>
          {proposed && (
            <span className="text-muted-foreground">
              {t('settings_editor.school.proposed', {
                value: proposed.clears
                  ? t('settings_editor.school.proposed_follow')
                  : format(proposed.value as SettingValue, type),
              })}
            </span>
          )}
        </div>
      )}

      <div className="space-y-1 text-sm text-muted-foreground">
        {reason && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="setting-reason">
            <p className="flex items-start gap-1.5">
              <Icon name={REASON_ICON[reason]} size={16} className="mt-0.5 shrink-0" />
              <span>
                {t(
                  `settings_editor.school.reasons.${reason === 'already_open' && openFromAbove ? 'already_open_above' : reason}`
                )}
              </span>
            </p>
            {reason === 'already_open' && requestHref && (
              <Link
                href={requestHref}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-primary underline-offset-4 hover:underline"
                data-testid="see-request"
              >
                {t('settings_editor.school.see_request')}
                <Icon name="arrow-right" size={16} />
              </Link>
            )}
          </div>
        )}
        {field.envWins && (
          <p className="flex items-start gap-1.5 text-warning">
            <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
            <span>{t('configuration.school_settings.env_wins')}</span>
          </p>
        )}
        {editable && field.needsPrincipal && (
          <p className="flex items-start gap-1.5">
            <Icon name="info" size={16} className="mt-0.5 shrink-0" />
            <span>{t('configuration.school_settings.needs_principal')}</span>
          </p>
        )}
      </div>

      <AnimatePresence initial={false}>
        {clearing && (
          <motion.p
            key="clearing"
            variants={variants.fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="text-sm text-primary"
          >
            {t('settings_editor.school.follow_pending')}
          </motion.p>
        )}
      </AnimatePresence>

      {editable && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t pt-3">
          {!field.ownValue && !setting && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() => onEdit(field.key, { mode: 'set', value: field.current })}
              aria-label={t('settings_editor.school.set_here_label', { name: field.label })}
              data-testid={`set-${field.key}`}
            >
              <Icon name="edit" size={16} />
              {t('settings_editor.school.set_here')}
            </Button>
          )}
          {!field.ownValue && setting && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() => onEdit(field.key, undefined)}
            >
              <Icon name="undo" size={16} />
              {t('settings_editor.field.cancel_set')}
            </Button>
          )}
          {field.ownValue && !clearing && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() => onEdit(field.key, { mode: 'clear' })}
              data-testid={`follow-${field.key}`}
            >
              <Icon name="undo" size={16} />
              {t('configuration.school_settings.follow_above')}
            </Button>
          )}
          {field.ownValue && edit !== undefined && (clearing || changed) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() => onEdit(field.key, undefined)}
            >
              <Icon name="close" size={16} />
              {t('settings_editor.field.discard')}
            </Button>
          )}
        </div>
      )}
    </article>
  )
})
