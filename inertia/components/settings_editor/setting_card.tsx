import { memo, useId } from 'react'
import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { StatusChip } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import { Switch } from '~/components/ui/switch'
import { formatDate } from '~/lib/dates'
import { toJakartaDate } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'
import { SettingControlInput } from './setting_control'
import {
  cardViewOf,
  initialInputOf,
  type DraftInput,
  type Edit,
  type EditorLevel,
  type InputProblem,
  type SettingField,
} from './settings_draft'

/** Card actions wrap their label on a phone instead of running past the card ("Kembalikan ke nilai …"). */
const ACTION_BUTTON =
  'h-auto min-h-11 shrink whitespace-normal py-2 text-start md:h-auto md:min-h-9'

/** An ISO instant as its WIB date, "13 Desember 2026". */
const dateOf = (iso: string) => (iso ? formatDate(toJakartaDate(iso)) : '')

/** The type problem of an input in words (tier 3, under the control). */
export function useProblemText() {
  const t = useT()
  return (problem: InputProblem) => {
    if (problem.code === 'list_item') {
      const inner = String(problem.values?.problem ?? 'required')
      return t('settings_editor.errors.list_item', {
        index: problem.values?.index ?? 1,
        message: t(`settings_editor.errors.${inner}`, problem.values),
      })
    }
    return t(`settings_editor.errors.${problem.code}`, problem.values)
  }
}

/** The pending or scheduled change on the same key and target, with its proposed value. */
function PendingNote({ pending }: { pending: NonNullable<SettingField['pending']> }) {
  const t = useT()
  const chip =
    pending.status === 'scheduled' && pending.startsAt
      ? t('settings_editor.pending.scheduled', { date: dateOf(pending.startsAt) })
      : t(`settings_editor.pending.${pending.status === 'scheduled' ? 'approved' : pending.status}`)
  const line = pending.by
    ? t('settings_editor.pending.proposed_by', {
        value: pending.display,
        name: pending.by,
        date: dateOf(pending.at),
      })
    : t('settings_editor.pending.proposed', { value: pending.display, date: dateOf(pending.at) })
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="setting-pending">
      <StatusChip tone={pending.status.startsWith('pending_') ? 'info' : 'primary'} icon="calendar">
        {chip}
      </StatusChip>
      <span className="text-muted-foreground">{line}</span>
    </div>
  )
}

/** Why a field cannot change here, with the way to where it can. */
function ReadOnlyNote({
  field,
  reason,
  level,
}: {
  field: SettingField
  reason: NonNullable<SettingField['reason']>
  level: EditorLevel
}) {
  const t = useT()
  const message =
    reason === 'locked_above'
      ? field.lockedBy
        ? t('settings_editor.reasons.locked_above', { name: field.lockedBy.name })
        : t('settings_editor.reasons.locked_above_unknown')
      : reason === 'level_not_allowed'
        ? t('settings_editor.reasons.level_not_allowed', {
            level: t(`settings_editor.level_words.${level}`),
          })
        : t(`settings_editor.reasons.${reason}`)
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
      data-testid="setting-reason"
    >
      <p className="text-muted-foreground">
        <Icon
          name={reason === 'env' ? 'device' : reason === 'already_open' ? 'inbox' : 'lock'}
          size={16}
          className="me-1.5 inline-block align-[-3px]"
        />
        {message}
      </p>
      {reason === 'locked_above' && field.lockedBy?.href && (
        <Link
          href={field.lockedBy.href}
          className="inline-flex min-h-11 items-center rounded-md font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('settings_editor.field.open_level', { name: field.lockedBy.name })}
        </Link>
      )}
    </div>
  )
}

/**
 * One setting in the editor (admin-panel.md §7, value states §5): label,
 * help, source badge, the control or the value in force, "Bawaan SIGRAK",
 * the extra line, a pending change, and the actions its state allows:
 * "Atur untuk konteks ini" on an inherited value, "Kembalikan ke nilai
 * …" on a value set here, the lock for the levels below. Read-only
 * fields say why and link to where they change.
 */
export const SettingCard = memo(function SettingCardView({
  field,
  edit,
  level,
  problem,
  serverError,
  highlighted,
  onEdit,
}: {
  field: SettingField
  edit: Edit | undefined
  level: EditorLevel
  problem: string | null
  serverError: string | null
  highlighted: boolean
  onEdit: (key: string, edit: Edit | undefined) => void
}) {
  const t = useT()
  const id = useId()
  const controlId = `${id}-control`
  const helpId = `${id}-help`
  const errorId = `${id}-error`
  const view = cardViewOf(field, edit, level)
  const { changed, clearing, open } = view
  const setEdit = edit?.mode === 'set' ? edit : null
  const input: DraftInput = setEdit ? setEdit.input : initialInputOf(field)
  const locked = setEdit ? setEdit.locked : field.locked
  const error = problem ?? serverError
  const describedBy = [field.help ? helpId : null, error ? errorId : null].filter(Boolean).join(' ')
  const parent = field.parentName ?? t('settings_editor.field.parent_unknown')

  const change = (next: DraftInput) => onEdit(field.key, { mode: 'set', input: next, locked })
  const changeLock = (next: boolean) => onEdit(field.key, { mode: 'set', input, locked: next })

  return (
    <article
      data-setting-key={field.key}
      data-highlighted={highlighted || undefined}
      data-state={field.state}
      data-changed={changed || undefined}
      aria-labelledby={`${controlId}-label`}
      className={cn(
        'scroll-mt-32 space-y-3 rounded-xl border bg-card p-4 shadow-xs transition-[background-color,box-shadow,border-color] duration-(--duration-slow) ease-standard sm:p-5',
        changed && 'border-primary/50',
        highlighted && 'bg-accent ring-2 ring-primary/60'
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-60 space-y-1">
          <label
            id={`${controlId}-label`}
            htmlFor={open ? controlId : undefined}
            className="block text-base font-semibold leading-snug"
          >
            {field.label}
          </label>
          {field.help && (
            <p id={helpId} className="text-sm text-muted-foreground">
              {field.help}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {changed && (
            <StatusChip tone="primary" icon="edit">
              {t('settings_editor.field.unsaved')}
            </StatusChip>
          )}
          {field.locked && field.state === 'here' && (
            <StatusChip tone="warning" icon="lock">
              {t('settings_editor.field.locked_here')}
            </StatusChip>
          )}
          {field.source && <ContextSourceBadge source={field.source} />}
        </div>
      </div>

      {open ? (
        <div className="space-y-1.5">
          <SettingControlInput
            control={field.control}
            type={field.type}
            input={input}
            onChange={change}
            label={field.label}
            aria={{
              'id': controlId,
              'aria-invalid': error ? true : undefined,
              'aria-describedby': describedBy || undefined,
            }}
          />
          {error && (
            <p id={errorId} className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <p
          className={cn(
            'break-words text-lg font-semibold tabular-nums',
            clearing && 'text-muted-foreground line-through'
          )}
          data-testid="setting-value"
        >
          {field.display || t('settings_editor.field.empty')}
        </p>
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span>
          {t('settings_editor.field.default', {
            value: field.defaultDisplay || t('settings_editor.field.empty'),
          })}
        </span>
        {field.extra && <span>{field.extra}</span>}
        <code className="min-w-0 break-all font-mono text-xs leading-5">{field.key}</code>
      </div>

      {field.pending && <PendingNote pending={field.pending} />}

      {view.reason && <ReadOnlyNote field={field} reason={view.reason} level={level} />}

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
            {t('settings_editor.field.reset_pending', { name: parent })}
          </motion.p>
        )}
      </AnimatePresence>

      {(field.editable || field.link) && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t pt-3">
          {view.setHere && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() =>
                onEdit(field.key, { mode: 'set', input: initialInputOf(field), locked: false })
              }
            >
              <Icon name="edit" size={16} />
              {t('settings_editor.field.set_here')}
            </Button>
          )}
          {view.cancelSet && (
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
          {view.reset && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={ACTION_BUTTON}
              onClick={() => onEdit(field.key, { mode: 'clear' })}
            >
              <Icon name="undo" size={16} />
              {t('settings_editor.field.reset_to', { name: parent })}
            </Button>
          )}
          {view.discard && (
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
          {view.lock && (
            <label className="ms-auto flex min-h-11 items-center gap-3 text-sm font-semibold">
              <Switch checked={locked} onCheckedChange={changeLock} />
              {t('settings_editor.field.lock')}
            </label>
          )}
          {field.link && (
            <Link
              href={field.link.href}
              className="inline-flex min-h-11 items-center rounded-md gap-1.5 font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t(`settings_editor.field.link_${field.link.kind}`)}
              <Icon name="arrow-right" size={16} />
            </Link>
          )}
        </div>
      )}
    </article>
  )
})
