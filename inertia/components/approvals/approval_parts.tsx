import { motion } from 'motion/react'
import type { ChangeRequest } from '~/components/configuration/change_list'
import { useItemLabel } from '~/components/configuration/change_list'
import { Icon } from '~/components/icon'
import { StatusChip } from '~/components/patterns/status_chip'
import { FormField } from '~/components/patterns/form_field'
import { TextField } from '~/components/text_field'
import { Textarea } from '~/components/ui/textarea'
import {
  CONTEXT_ICON,
  KIND_ICON,
  NOTE_MAX,
  type ApprovalResult,
  type RequestKind,
} from '~/lib/console_approvals'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/**
 * Small parts of the Persetujuan inbox (RS-77 part d, admin-panel.md
 * §9, D-592): the type with its icon, the context, the Darurat chip,
 * the one-line summary, the reason at a failed row, and the code and
 * reason fields shared by the bulk dialogs and the detail.
 */

/** A request as the console sends it (`RequestView` with kind, urgent, context, fingerprint). */
export type ConsoleRequest = ChangeRequest

export const kindOf = (request: ConsoleRequest): RequestKind =>
  request.kind ?? (request.layer ? 'layer' : 'setting')

/** Type icon in a soft box and its label; the label is the cue, the icon reinforces. */
export function KindLabel({
  request,
  compact = false,
}: {
  request: ConsoleRequest
  compact?: boolean
}) {
  const t = useT()
  const kind = kindOf(request)
  return (
    <span className="inline-flex items-center gap-2" data-testid="request-kind">
      <span
        aria-hidden
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-lg bg-accent text-primary',
          compact ? 'size-6' : 'size-8'
        )}
      >
        <Icon name={KIND_ICON[kind]} size={compact ? 14 : 16} />
      </span>
      <span className="font-medium">{t(`console_approvals.kinds.${kind}`)}</span>
    </span>
  )
}

/** "Nasional", a region or school name, or "Beberapa konteks", with the level icon. */
export function ContextLabel({ request }: { request: ConsoleRequest }) {
  const t = useT()
  const context = request.context
  if (!context) return <span className="text-muted-foreground">–</span>
  const name =
    context.name ??
    (context.level === 'global'
      ? t('console_approvals.context.global')
      : t('console_approvals.context.mixed'))
  return (
    <span className="inline-flex items-center gap-1.5 break-words" data-testid="request-context">
      <Icon
        name={CONTEXT_ICON[context.level]}
        size={16}
        className="shrink-0 text-muted-foreground"
      />
      {name}
    </span>
  )
}

export function UrgentChip() {
  const t = useT()
  return (
    <StatusChip tone="destructive" icon="emergency-off">
      {t('console_approvals.urgent')}
    </StatusChip>
  )
}

/**
 * One line that names the usulan: the first item ("Lama simpan log dan 2
 * lainnya"), the layer proposal's label, a restore, or its number.
 */
export function useRequestSummary() {
  const t = useT()
  const label = useItemLabel()
  return (request: ConsoleRequest) => {
    if (request.layer) return request.layer.label ?? request.layer.publicId
    const first = request.items[0]
    if (!first) {
      return request.restoreOfVersionId
        ? t('console_approvals.summary_restore', { id: request.restoreOfVersionId })
        : t('console_approvals.summary_number', { id: request.id })
    }
    const name = label(
      first.key,
      first.subject,
      first.rolePower,
      first.staffScope,
      first.templateName
    )
    return request.items.length > 1
      ? t('console_approvals.summary_more', {
          label: name,
          count: formatNumber(request.items.length - 1),
        })
      : name
  }
}

/** The reason a decision did not go through, at its row (tier 0 error style). */
export function ResultReason({ result }: { result: ApprovalResult }) {
  const t = useT()
  const reduced = useReducedMotionPreference()
  const text = result.message ?? t(`console_approvals.results.${result.status}`)
  return (
    <motion.p
      initial={reduced ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-1.5 flex items-start gap-1.5 rounded-md border border-destructive/30 bg-destructive-soft px-2 py-1 text-sm text-destructive"
      data-testid={`result-${result.id}`}
    >
      <Icon name="error" size={16} className="mt-0.5 shrink-0" />
      <span className="break-words">{text}</span>
    </motion.p>
  )
}

/** The 6-digit authenticator code (D-343): numeric keypad and one-time-code autofill. */
export function CodeField({
  value,
  onChange,
  error,
  hint,
  autoFocus = true,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  hint?: string
  autoFocus?: boolean
}) {
  const t = useT()
  return (
    <TextField
      label={t('console_approvals.code.label')}
      hint={hint ?? t('console_approvals.code.hint')}
      error={error}
      name="code"
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9 ]*"
      maxLength={7}
      required
      autoFocus={autoFocus}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="max-w-48 text-lg tracking-[0.3em] tabular-nums"
      data-testid="code-input"
    />
  )
}

/** The required rejection reason (D-568, D-592), 1–500 characters, with a counter. */
export function ReasonField({
  value,
  onChange,
  error,
  autoFocus = true,
}: {
  value: string
  onChange: (value: string) => void
  error?: string
  autoFocus?: boolean
}) {
  const t = useT()
  const length = value.trim().length
  return (
    <FormField
      label={t('console_approvals.reason.label')}
      hint={
        <span className="flex flex-wrap justify-between gap-x-3">
          <span>{t('console_approvals.reason.hint')}</span>
          <span className={cn('tabular-nums', length > NOTE_MAX && 'text-destructive')}>
            {t('console_approvals.reason.counter', {
              count: formatNumber(length),
              max: formatNumber(NOTE_MAX),
            })}
          </span>
        </span>
      }
      error={error}
    >
      {(field) => (
        <Textarea
          {...field}
          name="note"
          rows={3}
          required
          autoFocus={autoFocus}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          data-testid="reason-input"
        />
      )}
    </FormField>
  )
}
