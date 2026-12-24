import { memo, useId, useState, type ReactNode } from 'react'
import type { MatrixPower, RoleScope } from '~/components/accounts/added_roles'
import {
  canResetCell,
  shownScopeOf,
  type MatrixCell,
  type MatrixPick,
} from '~/components/accounts/matrix_draft'
import { useFormatWhen } from '~/components/configuration/change_list'
import { Icon, type IconName } from '~/components/icon'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * One cell of Peran sekolah (RS-92 part b2, D-690): a picker with only
 * the scopes this power knows, or the scope in words where the member
 * may not change it or a change is still open (one open change per
 * cell). Under it, always in words: "Belum dikirim" with the scope still
 * in force, "Diubah sekolah" with the default, "Menunggu" or "Terjadwal"
 * with the proposed scope, and on a picker "Kembalikan ke bawaan".
 * Memoised, since a matrix holds about a hundred of them.
 */

export type MatrixMark = 'changed' | 'unsent' | 'waiting' | 'scheduled'

const markStyle: Record<MatrixMark, { tone: StatusTone; icon: IconName }> = {
  changed: { tone: 'info', icon: 'school' },
  unsent: { tone: 'primary', icon: 'write' },
  waiting: { tone: 'warning', icon: 'git-pull-request' },
  scheduled: { tone: 'neutral', icon: 'calendar' },
}

export function MatrixMarkChip({ mark }: { mark: MatrixMark }) {
  const t = useT()
  const { tone, icon } = markStyle[mark]
  return (
    <StatusChip tone={tone} icon={icon}>
      {t(`school_roles.matrix.marks.${mark}`)}
    </StatusChip>
  )
}

export const MatrixCellView = memo(function MatrixCellInner({
  power,
  cell,
  pick,
  label,
  editable,
  disabled,
  layout,
  onPick,
}: {
  power: MatrixPower
  cell: MatrixCell
  pick: MatrixPick | null
  /** "Guru piket: Izin: lihat", the picker's accessible name. */
  label: string
  editable: boolean
  disabled: boolean
  /** Centred in the table, left-aligned in the phone list. */
  layout: 'table' | 'list'
  onPick: (power: string, cell: MatrixCell, scope: RoleScope | null) => void
}) {
  const t = useT()
  const when = useFormatWhen()
  const id = useId()
  const [open, setOpen] = useState(false)
  const scopeText = (scope: RoleScope) => t(`school_roles.scopes.${scope}`)
  const shown = shownScopeOf(cell, pick)
  const { waiting } = cell
  const proposed = waiting
    ? waiting.scope && waiting.scope !== cell.default
      ? scopeText(waiting.scope)
      : t('school_roles.matrix.option_default', { scope: scopeText(cell.default) })
    : null

  const marks: ReactNode[] = []
  if (pick) {
    marks.push(
      <Mark key="unsent" mark="unsent" layout={layout}>
        {t('school_roles.matrix.marks.now', { scope: scopeText(cell.scope) })}
      </Mark>
    )
  } else if (cell.changed) {
    marks.push(
      <Mark key="changed" mark="changed" layout={layout}>
        {t('school_roles.matrix.marks.default_is', { scope: scopeText(cell.default) })}
      </Mark>
    )
  }
  if (waiting && proposed) {
    marks.push(
      <Mark key="waiting" mark={waiting.scheduledFor ? 'scheduled' : 'waiting'} layout={layout}>
        {waiting.scheduledFor
          ? t('school_roles.matrix.marks.starts', {
              when: when(waiting.scheduledFor),
              scope: proposed,
            })
          : t('school_roles.matrix.marks.proposed', { scope: proposed })}
      </Mark>
    )
  }

  return (
    <div
      className={cn('grid gap-1.5', layout === 'table' && 'justify-items-center')}
      data-testid={`cell-${cell.role}-${power.key}`}
      data-unsent={pick !== null || undefined}
    >
      {editable ? (
        <Select
          value={shown}
          open={open}
          onOpenChange={setOpen}
          disabled={disabled}
          onValueChange={(next) => onPick(power.key, cell, next as RoleScope)}
        >
          <SelectTrigger
            id={`${id}-scope`}
            aria-label={label}
            aria-describedby={marks.length > 0 ? `${id}-marks` : undefined}
            className={cn(
              // Long scopes wrap instead of being cut off.
              'h-auto min-h-11 w-full gap-1 py-1.5 leading-snug [&>span]:line-clamp-none',
              layout === 'table' && 'min-w-36 px-2.5 text-sm md:min-h-10',
              pick && 'border-primary ring-1 ring-primary'
            )}
          >
            <SelectValue>{scopeText(shown)}</SelectValue>
          </SelectTrigger>
          {/* The options exist only while open: about a hundred pickers share the page. */}
          {open && (
            <SelectContent className="w-72 max-w-[calc(100vw-2rem)]">
              {power.scopes.map((scope) => (
                <SelectItem
                  key={scope}
                  value={scope}
                  description={scope === 'none' ? undefined : t(`school_roles.scope_help.${scope}`)}
                >
                  {scope === cell.default
                    ? t('school_roles.matrix.option_default', { scope: scopeText(scope) })
                    : scopeText(scope)}
                </SelectItem>
              ))}
            </SelectContent>
          )}
        </Select>
      ) : (
        <ScopeText scope={cell.scope} layout={layout} />
      )}
      {marks.length > 0 && (
        <div
          id={`${id}-marks`}
          className={cn('grid gap-1.5', layout === 'table' && 'justify-items-center')}
        >
          {marks}
        </div>
      )}
      {editable && canResetCell(cell, pick) && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled}
          aria-label={t('school_roles.matrix.reset_for', { cell: label })}
          className={cn(
            'h-auto min-h-11 whitespace-normal md:min-h-8',
            layout === 'table' ? 'px-2 text-xs' : '-ms-3 justify-self-start'
          )}
          onClick={() => {
            onPick(power.key, cell, null)
            // This button goes away: keep the keyboard at the cell.
            document.getElementById(`${id}-scope`)?.focus()
          }}
          data-testid={`reset-${cell.role}-${power.key}`}
        >
          <Icon name="undo" size={14} className="shrink-0" />
          {t('school_roles.matrix.reset')}
        </Button>
      )}
    </div>
  )
})

function Mark({
  mark,
  layout,
  children,
}: {
  mark: MatrixMark
  layout: 'table' | 'list'
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'grid gap-0.5',
        layout === 'table' ? 'justify-items-center' : 'justify-items-start'
      )}
    >
      <MatrixMarkChip mark={mark} />
      <span className="text-xs text-muted-foreground">{children}</span>
    </div>
  )
}

/** The scope as text; the dash for "Tidak ada" only in the dense table. */
function ScopeText({ scope, layout }: { scope: RoleScope; layout: 'table' | 'list' }) {
  const t = useT()
  if (scope !== 'none' || layout === 'list') return <span>{t(`school_roles.scopes.${scope}`)}</span>
  return (
    <span className="text-muted-foreground">
      <span aria-hidden>–</span>
      <span className="sr-only">{t('school_roles.scopes.none')}</span>
    </span>
  )
}
