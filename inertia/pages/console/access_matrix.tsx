import { useMemo, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import {
  cellEditable,
  cellId,
  changesOf,
  heldBy,
  heldCount,
  lockNoteOf,
  setCell,
  shownValue,
  type AbilityGroup,
  type AbilityRow,
  type AccessDraft,
  type MatrixCell,
  type RoleColumn,
} from '~/components/configuration/access_draft'
import { historyHref } from '~/components/configuration/feature_draft'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

type Props = {
  roles: RoleColumn[]
  groups: AbilityGroup[]
  ownRoles: string[]
  can: { manage: boolean; owner: boolean }
  pendingCount: number
  /** Cells unlike the code matrix (`POWERS`). */
  differsFromDefault: number
}

const SAVE = '/peran'
const RESET = '/peran/kembalikan'
const APPROVALS = '/persetujuan'

const abilityLabel = (ability: string) => `staff.abilities.${ability}`
const roleLabel = (role: string) => `staff.roles.${role}`

/**
 * Konsol /peran (RS-74 part c, admin-panel.md §12, D-314, D-578): what
 * every role may do, read from `role_powers`. From 1024 px a matrix
 * with a sticky first column and header; staff with `access.manage`
 * tick cells, which stay a draft until "Tinjau perubahan" opens the
 * Ringkasan (`POST /peran`). Their own role columns and the Pemilik
 * column are locked and say so. Smaller screens get one read-only
 * accordion per role. Ability `access.view`.
 */
export default function ConsoleAccessMatrix({
  roles,
  groups,
  ownRoles,
  can,
  pendingCount,
  differsFromDefault,
}: Props) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  const wide = useMediaQuery(SIDEBAR_QUERY, true)
  const errors = usePage().props.errors as Record<string, string> | undefined

  const [draft, setDraft] = useState<AccessDraft>({})
  // A new matrix from the server (after a save or reload) restarts the draft.
  const [draftBase, setDraftBase] = useState(groups)
  if (draftBase !== groups) {
    setDraftBase(groups)
    setDraft({})
  }

  const editing = can.manage && wide
  const changes = useMemo(
    () => (editing ? changesOf(roles, groups, draft, can) : []),
    [editing, roles, groups, draft, can]
  )
  const [sending, setSending] = useState(false)
  const lockNote = lockNoteOf(roles, can.owner)

  const send = () =>
    router.post(
      SAVE,
      { changes },
      {
        preserveScroll: true,
        onStart: () => setSending(true),
        onFinish: () => setSending(false),
      }
    )

  const changeError = errors
    ? Object.entries(errors).find(([key]) => key === 'changes' || key.startsWith('changes.'))?.[1]
    : undefined

  return (
    <>
      <PageHeader
        title={t('staff.matrix.title')}
        description={t('console.access_matrix.intro')}
        meta={
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <span>
              {ownRoles.length > 0
                ? t('staff.matrix.your_roles', {
                    roles: ownRoles.map((role) => t(roleLabel(role))).join(', '),
                  })
                : t('staff.matrix.no_roles')}
            </span>
            <StatusChip tone={differsFromDefault > 0 ? 'info' : 'neutral'}>
              {differsFromDefault > 0
                ? t('console.access_matrix.differs_count', {
                    count: formatNumber(differsFromDefault),
                  })
                : t('console.access_matrix.same_as_default')}
            </StatusChip>
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="ghost">
              <Link href={historyHref(null, 'role_power')} data-testid="matrix-history">
                <Icon name="activity" size={16} />
                {t('console.access_matrix.history_link')}
              </Link>
            </Button>
            {editing && differsFromDefault > 0 && (
              <ResetToDefault
                differs={differsFromDefault}
                hasDraft={changes.length > 0}
                disabled={sending}
              />
            )}
          </div>
        }
      />

      <div className="grid gap-4 pb-24">
        {pendingCount > 0 && (
          <Alert variant="warning" data-testid="matrix-pending">
            <AlertDescription>
              {t(
                can.owner
                  ? 'console.access_matrix.pending_banner_owner'
                  : 'console.access_matrix.pending_banner',
                {
                  count: formatNumber(pendingCount),
                }
              )}
            </AlertDescription>
            {mayOpenApprovals && (
              <AlertActions>
                <Button asChild variant="outline" size="sm">
                  <Link href={APPROVALS}>{t('console.access_matrix.pending_link')}</Link>
                </Button>
              </AlertActions>
            )}
          </Alert>
        )}
        {!can.manage && (
          <Alert variant="info">
            <AlertDescription>{t('console.access_matrix.read_only')}</AlertDescription>
          </Alert>
        )}
        {can.manage && !wide && (
          <Alert variant="info" icon="device">
            <AlertDescription>{t('console.access_matrix.phone_note')}</AlertDescription>
          </Alert>
        )}
        {editing && lockNote && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <Icon name="lock" size={18} className="mt-0.5 shrink-0" />
            {t(`console.access_matrix.lock_note_${lockNote}`)}
          </p>
        )}
        {changeError && (
          <Alert variant="destructive">
            <AlertDescription>{changeError}</AlertDescription>
          </Alert>
        )}

        {wide ? (
          <>
            <Legend editing={editing} />
            <MatrixTable
              roles={roles}
              groups={groups}
              ownRoles={ownRoles}
              draft={draft}
              editing={editing}
              can={can}
              onPick={(role, row, granted) => setDraft((now) => setCell(now, role, row, granted))}
            />
          </>
        ) : (
          <RoleAccordion roles={roles} groups={groups} ownRoles={ownRoles} />
        )}

        <p className="max-w-3xl text-sm text-muted-foreground">{t('staff.matrix.student_note')}</p>
      </div>

      <AnimatePresence>
        {changes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={spring.snappy}
            className="glass-strong sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 mt-4 flex flex-col gap-2 rounded-xl border border-glass-border p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-4"
            role="region"
            aria-label={t('console.access_matrix.unsaved', { count: formatNumber(changes.length) })}
            data-testid="matrix-save-bar"
          >
            <p className="text-sm font-semibold" aria-live="polite">
              {t('console.access_matrix.unsaved', { count: formatNumber(changes.length) })}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="ghost" disabled={sending} onClick={() => setDraft({})}>
                {t('console.access_matrix.discard')}
              </Button>
              <Button type="button" loading={sending} onClick={send}>
                {t('console.access_matrix.review', { count: formatNumber(changes.length) })}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* ----------------------------------------------------------------------
 * Legend
 * -------------------------------------------------------------------- */

/** What the marks in the matrix mean; every mark also has its words. */
function Legend({ editing }: { editing: boolean }) {
  const t = useT()
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <span className="font-semibold">{t('staff.matrix.legend')}:</span>
      <span className="inline-flex items-center gap-2">
        <ReadMark granted />
        <span aria-hidden>{t('staff.matrix.full')}</span>
      </span>
      <span className="inline-flex items-center gap-2">
        <ReadMark granted={false} />
        <span aria-hidden>{t('staff.matrix.none')}</span>
      </span>
      <span className="inline-flex items-center gap-2">
        <Icon name="region" size={18} className="text-info" />
        {t('console.access_matrix.legend_scoped')}
      </span>
      {editing && (
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="inline-block size-5 rounded-md ring-2 ring-primary" />
          {t('console.access_matrix.legend_changed')}
        </span>
      )}
      <span className="inline-flex items-center gap-2">
        <PendingTag />
        <span>{t('console.access_matrix.legend_pending')}</span>
      </span>
      <span className="inline-flex items-center gap-2">
        <DefaultDot />
        {t('console.access_matrix.legend_differs')}
      </span>
      <span className="inline-flex items-center gap-2">
        <Icon name="lock" size={18} className="text-muted-foreground" />
        {t('console.access_matrix.legend_locked')}
      </span>
    </div>
  )
}

/* ----------------------------------------------------------------------
 * Matrix (laptop)
 * -------------------------------------------------------------------- */

function MatrixTable({
  roles,
  groups,
  ownRoles,
  draft,
  editing,
  can,
  onPick,
}: {
  roles: RoleColumn[]
  groups: AbilityGroup[]
  ownRoles: string[]
  draft: AccessDraft
  editing: boolean
  can: { manage: boolean }
  onPick: (role: string, row: AbilityRow, granted: boolean) => void
}) {
  const t = useT()
  return (
    <div
      className="relative max-h-[calc(100dvh-10rem)] overflow-auto rounded-xl border bg-card shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      data-testid="matrix-table"
      // Keyboard users scroll the wide matrix (axe: scrollable region).
      tabIndex={0}
      role="region"
      aria-label={t('console.access_matrix.caption')}
    >
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">{t('console.access_matrix.caption')}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky top-0 left-0 z-30 border-r border-b bg-background px-3 py-3 text-xs font-semibold text-muted-foreground"
            >
              {t('console.access_matrix.ability')}
            </th>
            {roles.map((column) => (
              <ColumnHeader
                key={column.role}
                column={column}
                own={ownRoles.includes(column.role)}
              />
            ))}
          </tr>
        </thead>
        {groups.map(({ group, abilities }) => (
          <tbody key={group}>
            <tr>
              <th
                scope="colgroup"
                colSpan={roles.length + 1}
                className="border-b bg-muted/60 px-3 py-2 text-xs font-bold tracking-wide text-foreground uppercase"
              >
                {/* Stays in view while the matrix scrolls sideways. */}
                <span className="sticky left-3">{t(`staff.ability_groups.${group}`)}</span>
              </th>
            </tr>
            {abilities.map((row) => (
              <tr key={row.ability} className="group">
                <th
                  scope="row"
                  className="sticky left-0 z-10 min-w-60 border-r border-b bg-card px-3 py-2 font-medium group-hover:bg-muted"
                >
                  {t(abilityLabel(row.ability))}
                </th>
                {roles.map((column) => (
                  <td
                    key={column.role}
                    className="border-b px-1 py-1.5 text-center align-middle group-hover:bg-muted/60"
                  >
                    <MatrixCellView
                      column={column}
                      row={row}
                      draft={draft}
                      editable={editing && cellEditable(column, row.cells[column.role], can)}
                      onPick={onPick}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function ColumnHeader({ column, own }: { column: RoleColumn; own: boolean }) {
  const t = useT()
  return (
    <th
      scope="col"
      className={cn(
        'sticky top-0 z-20 min-w-24 border-b bg-background px-2 py-3 text-center align-bottom text-xs font-semibold',
        own ? 'text-primary' : 'text-muted-foreground'
      )}
    >
      <span className="flex flex-col items-center gap-1">
        <span className="flex items-center gap-1">
          {column.lockReason && <Icon name="lock" size={14} />}
          {column.scoped && <Icon name="region" size={14} className="text-info" />}
        </span>
        <span>{t(roleLabel(column.role))}</span>
        {column.lockReason && (
          <span className="sr-only">{t(`console.access_matrix.locked_${column.lockReason}`)}</span>
        )}
        {column.scoped && (
          <span className="sr-only">{t('console.access_matrix.legend_scoped')}</span>
        )}
      </span>
    </th>
  )
}

/** A read-only cell: a tick or a dash, with its words for screen readers. */
function ReadMark({ granted, label }: { granted: boolean; label?: string }) {
  const t = useT()
  const words = granted ? t('staff.matrix.full') : t('staff.matrix.none')
  return granted ? (
    <span className="inline-flex size-7 items-center justify-center text-success">
      <Icon name="check" size={20} />
      <span className="sr-only">{label ? `${label}: ${words}` : words}</span>
    </span>
  ) : (
    <span className="inline-flex size-7 items-center justify-center text-muted-foreground">
      <span aria-hidden>–</span>
      <span className="sr-only">{label ? `${label}: ${words}` : words}</span>
    </span>
  )
}

function PendingTag() {
  const t = useT()
  return (
    <span
      aria-hidden
      className="inline-flex items-center rounded-full border border-warning/35 bg-warning-soft px-1.5 text-[0.6875rem] leading-5 font-semibold text-warning"
    >
      {t('console.access_matrix.pending')}
    </span>
  )
}

/** The cell differs from the code matrix: a small ring, explained in the legend. */
function DefaultDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2 rounded-full border-2 border-info bg-transparent',
        className
      )}
    />
  )
}

/**
 * One cell: a checkbox named "Admin: Kelola sekolah" when the person may
 * change it, else the read-only mark. A changed cell is outlined; a
 * cell with an open usulan shows "Menunggu" and what it proposes.
 */
function MatrixCellView({
  column,
  row,
  draft,
  editable,
  onPick,
}: {
  column: RoleColumn
  row: AbilityRow
  draft: AccessDraft
  editable: boolean
  onPick: (role: string, row: AbilityRow, granted: boolean) => void
}) {
  const t = useT()
  const cell: MatrixCell | undefined = row.cells[column.role]
  if (!cell) return null
  const label = t('console.access_matrix.cell_label', {
    role: t(roleLabel(column.role)),
    ability: t(abilityLabel(row.ability)),
  })
  const value = shownValue(draft, column.role, row)
  const changed = draft[cellId(column.role, row.ability)] !== undefined && value !== cell.granted
  const differs = value !== cell.default

  return (
    <span className="relative inline-flex min-h-11 flex-col items-center justify-center gap-0.5">
      {editable ? (
        <span
          className={cn(
            'inline-flex size-9 items-center justify-center rounded-md transition-shadow duration-(--duration-fast)',
            changed && 'ring-2 ring-primary'
          )}
        >
          <Checkbox
            checked={value}
            onCheckedChange={(next) => onPick(column.role, row, next === true)}
            aria-label={label}
          />
        </span>
      ) : (
        <ReadMark granted={cell.granted} label={label} />
      )}
      {cell.pending && (
        <>
          <PendingTag />
          <span className="sr-only">
            {cell.pendingValue === undefined
              ? t('console.access_matrix.legend_pending')
              : t(
                  cell.pendingValue
                    ? 'console.access_matrix.pending_grant'
                    : 'console.access_matrix.pending_revoke'
                )}
          </span>
        </>
      )}
      {differs && (
        <>
          <DefaultDot className="absolute top-1 right-0" />
          <span className="sr-only">{t('console.access_matrix.legend_differs')}</span>
        </>
      )}
      {changed && <span className="sr-only">{t('console.access_matrix.legend_changed')}</span>}
    </span>
  )
}

/* ----------------------------------------------------------------------
 * Phone and tablet: one read-only accordion per role
 * -------------------------------------------------------------------- */

function RoleAccordion({
  roles,
  groups,
  ownRoles,
}: {
  roles: RoleColumn[]
  groups: AbilityGroup[]
  ownRoles: string[]
}) {
  const t = useT()
  const opened = ownRoles.filter((role) => roles.some((column) => column.role === role))
  return (
    <Accordion
      type="multiple"
      variant="card"
      defaultValue={opened.slice(0, 1)}
      data-testid="matrix-cards"
    >
      {roles.map((column) => {
        const held = heldBy(column.role, groups)
        const own = ownRoles.includes(column.role)
        return (
          <AccordionItem key={column.role} value={column.role}>
            <AccordionTrigger>
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <span className={cn(own && 'text-primary')}>{t(roleLabel(column.role))}</span>
                {own && (
                  <StatusChip tone="primary">{t('console.access_matrix.own_role')}</StatusChip>
                )}
                <StatusChip tone="neutral">
                  {t('console.access_matrix.power_count', {
                    count: formatNumber(heldCount(column.role, groups)),
                  })}
                </StatusChip>
              </span>
            </AccordionTrigger>
            <AccordionContent className="grid gap-4">
              <p>{t(`staff.role_notes.${column.role}`)}</p>
              {column.scoped && (
                <p className="flex items-start gap-2">
                  <Icon name="region" size={18} className="mt-0.5 shrink-0 text-info" />
                  {t('console.access_matrix.legend_scoped')}
                </p>
              )}
              {held.length === 0 ? (
                <p>{t('console.access_matrix.no_powers')}</p>
              ) : (
                held.map(({ group, abilities }) => (
                  <div key={group}>
                    <h3 className="text-xs font-bold tracking-wide text-foreground uppercase">
                      {t(`staff.ability_groups.${group}`)}
                    </h3>
                    <ul className="mt-2 grid gap-2">
                      {abilities.map((row) => {
                        const cell = row.cells[column.role]
                        return (
                          <li key={row.ability} className="flex items-start gap-2 text-foreground">
                            <Icon
                              name={cell?.granted ? 'check' : 'add'}
                              size={18}
                              className={cn(
                                'mt-0.5 shrink-0',
                                cell?.granted ? 'text-success' : 'text-muted-foreground'
                              )}
                            />
                            <span className="min-w-0">
                              {t(abilityLabel(row.ability))}
                              {cell?.pending && (
                                <span className="block text-xs font-semibold text-warning">
                                  {cell.pendingValue === undefined
                                    ? t('console.access_matrix.legend_pending')
                                    : t(
                                        cell.pendingValue
                                          ? 'console.access_matrix.pending_grant'
                                          : 'console.access_matrix.pending_revoke'
                                      )}
                                </span>
                              )}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))
              )}
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}

/* ----------------------------------------------------------------------
 * Kembalikan ke matriks awal
 * -------------------------------------------------------------------- */

/**
 * Tier 4: a dialog naming how many cells change; confirming proposes
 * the code matrix (`POST /peran/kembalikan`), which opens the
 * Ringkasan, so nothing applies before the person reviews it.
 */
function ResetToDefault({
  differs,
  hasDraft,
  disabled,
}: {
  differs: number
  hasDraft: boolean
  disabled: boolean
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  return (
    <>
      <Button type="button" variant="outline" disabled={disabled} onClick={() => setOpen(true)}>
        <Icon name="undo" size={18} />
        {t('console.access_matrix.reset.button')}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => !sending && setOpen(next)}
        title={t('console.access_matrix.reset.title')}
        description={
          <>
            {t('console.access_matrix.reset.body', { count: formatNumber(differs) })}
            {hasDraft && <> {t('console.access_matrix.reset.body_draft')}</>}
          </>
        }
        confirmLabel={t('console.access_matrix.reset.confirm')}
        processing={sending}
        onConfirm={() =>
          router.post(
            RESET,
            {},
            {
              preserveScroll: true,
              onStart: () => setSending(true),
              onFinish: () => {
                setSending(false)
                setOpen(false)
              },
            }
          )
        }
      />
    </>
  )
}
