import { useCallback, useMemo, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { toast } from 'sonner'
import {
  powerGroupsOf,
  usedScopesOf,
  type MatrixPower,
  type MatrixRole,
  type PowerGroup,
  type RoleScope,
} from '~/components/accounts/added_roles'
import { MatrixCellView, MatrixMarkChip, type MatrixMark } from '~/components/accounts/matrix_cell'
import {
  MAX_MATRIX_CHANGES,
  matrixCellEditable,
  matrixChangesOf,
  openCellsOf,
  pickOf,
  roleGroupsOf,
  setMatrixPick,
  type MatrixCell,
  type MatrixColumn,
  type MatrixDraft,
} from '~/components/accounts/matrix_draft'
import { SchoolSettingsTabs } from '~/components/configuration/school_settings_tabs'
import { Icon } from '~/components/icon'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { EditsBar } from '~/components/settings_editor/edits_bar'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { undoMs } from '~/lib/preferences'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

type Can = {
  change: boolean
  /** The operator's changes wait for the principal; the principal's apply after Ringkasan. */
  route: 'approval' | 'at_once'
}

type Props = {
  roles: MatrixColumn[]
  powers: MatrixPower[]
  can: Can
}

/** What both layouts need to draw and change cells. */
type MatrixProps = {
  roles: MatrixColumn[]
  groups: PowerGroup[]
  draft: MatrixDraft
  can: Can
  sending: boolean
  onPick: (power: string, cell: MatrixCell, scope: RoleScope | null) => void
}

const CHANGE_PATH = '/peran-sekolah/ubah'

const roleLabel = (role: MatrixRole) => `school_roles.roles.${role}`
const powerLabel = (key: string) => `school_roles.powers.${key.replaceAll('.', '_')}.label`

/**
 * Sekolah /peran-sekolah (RS-92 part b, D-690): what every school role
 * may do. The operator and the principal pick another scope per cell;
 * the picks stay a draft until "Tinjau perubahan" opens the Ringkasan,
 * where the operator's go to the principal and the principal's apply.
 * From 1024 px a matrix with a sticky first column and header; smaller
 * screens get one accordion per role with the same pickers. Principal,
 * operator and the locked rows are fixed by SIGRAK, and an operator
 * never changes the column of an added role they hold. A cell with a
 * waiting or scheduled change is read-only until that change is done. "Belum tersedia"
 * marks a power whose feature is not on here: it can be set already.
 */
export default function SchoolRoles({ roles, powers, can }: Props) {
  const t = useT()
  const wide = useMediaQuery(SIDEBAR_QUERY, true)
  const { role, errors } = usePage().props as {
    role?: string | null
    errors?: Record<string, string>
  }
  const groups = useMemo(() => powerGroupsOf(powers), [powers])

  const [draft, setDraft] = useState<MatrixDraft>({})
  const [sending, setSending] = useState(false)
  const changes = useMemo(
    () => matrixChangesOf(roles, powers, draft, can),
    [roles, powers, draft, can]
  )
  const tooMany = changes.length > MAX_MATRIX_CHANGES
  useUnsavedEdits(changes.length > 0)

  const onPick = useCallback(
    (power: string, cell: MatrixCell, scope: RoleScope | null) =>
      setDraft((now) => setMatrixPick(now, power, cell, scope)),
    []
  )

  const discard = () => {
    const saved = draft
    setDraft({})
    toast.success(t('settings_editor.bar.discarded'), {
      action: { label: t('settings_editor.bar.undo'), onClick: () => setDraft(saved) },
      duration: undoMs(),
    })
  }

  const review = () =>
    router.post(
      CHANGE_PATH,
      { changes },
      {
        // A refusal comes back here and keeps its place; the Ringkasan opens at its top.
        preserveScroll: ({ component }) => component === 'school/school_roles',
        preserveState: true,
        onStart: () => setSending(true),
        onFinish: () => setSending(false),
      }
    )

  const sendError = Object.entries(errors ?? {}).find(
    ([key]) => key === 'changes' || key.startsWith('changes.')
  )?.[1]
  const open = openCellsOf(powers)
  const ownRoles = roles.filter(({ blocked }) => blocked === 'own_role')
  const matrix: MatrixProps = { roles, groups, draft, can, sending, onPick }

  return (
    <>
      <PageHeader
        title={t('school_roles.matrix.title')}
        description={t('school_roles.matrix.intro')}
        actions={
          role === 'operator' && (
            <Button asChild variant="outline">
              <Link href="/guru" data-testid="manage-roles-link">
                <Icon name="teachers" />
                {t('school_roles.matrix.manage_link')}
              </Link>
            </Button>
          )
        }
      />
      <SchoolSettingsTabs active="roles" />

      <div className="grid gap-4">
        <div className="grid gap-1.5 text-sm">
          <Note icon="info" testId="matrix-route">
            {t(`school_roles.matrix.${can.change ? `route_${can.route}` : 'read_only'}`)}
          </Note>
          {can.change && ownRoles.length > 0 && (
            <Note icon="lock" testId="matrix-own-role">
              {t('school_roles.matrix.own_role', {
                roles: new Intl.ListFormat('id').format(
                  ownRoles.map((column) => t(roleLabel(column.role)))
                ),
              })}
            </Note>
          )}
        </div>
        {(open.waiting > 0 || open.scheduled > 0) && (
          <Alert variant="info" data-testid="matrix-open">
            <AlertDescription>
              {open.waiting > 0 && (
                <p>
                  {t('school_roles.matrix.open_waiting', { count: formatNumber(open.waiting) })}
                </p>
              )}
              {open.scheduled > 0 && (
                <p>
                  {t('school_roles.matrix.open_scheduled', {
                    count: formatNumber(open.scheduled),
                  })}
                </p>
              )}
              {can.change && <p>{t('school_roles.matrix.open_note')}</p>}
            </AlertDescription>
            <AlertActions>
              <Button asChild variant="outline" size="sm">
                {/* The operator finds open proposals on top of Pengaturan sekolah. */}
                <Link href={role === 'principal' ? '/persetujuan' : '/pengaturan-sekolah'}>
                  {t('school_roles.matrix.open_link')}
                </Link>
              </Button>
            </AlertActions>
          </Alert>
        )}
        {sendError && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{sendError}</AlertDescription>
          </Alert>
        )}
        {wide ? <MatrixTable {...matrix} /> : <RoleAccordion {...matrix} />}
        <Legend
          scopes={usedScopesOf(powers)}
          marks={marksOf(powers, can)}
          inactive={roles.some((column) => !column.available)}
          unavailable={powers.some((power) => !power.available)}
        />
      </div>

      {tooMany && (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {t('settings_editor.bar.too_many', { max: MAX_MATRIX_CHANGES })}
        </p>
      )}
      <EditsBar
        count={changes.length}
        problems={0}
        sending={sending}
        disabled={tooMany}
        onCancel={discard}
        onReview={review}
      />
    </>
  )
}

/** The marks the legend explains: all of them for who may change cells, else those on the page. */
function marksOf(powers: MatrixPower[], can: Can): MatrixMark[] {
  if (can.change) return ['changed', 'unsent', 'waiting', 'scheduled']
  const open = openCellsOf(powers)
  const marks: MatrixMark[] = []
  if (powers.some((power) => power.cells.some(({ changed }) => changed))) marks.push('changed')
  if (open.waiting > 0) marks.push('waiting')
  if (open.scheduled > 0) marks.push('scheduled')
  return marks
}

function Note({
  icon,
  testId,
  children,
}: {
  icon: 'info' | 'lock'
  testId: string
  children: string
}) {
  return (
    <p className="flex items-start gap-2 text-muted-foreground" data-testid={testId}>
      <Icon name={icon} size={18} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

/** Whether the member can set powers of this group before its feature is on. */
function editableAhead({ powers, unavailable }: PowerGroup, roles: MatrixColumn[], can: Can) {
  return (
    unavailable &&
    powers.some((power) =>
      roles.some((column) =>
        matrixCellEditable(
          column,
          power.cells.find((cell) => cell.role === column.role),
          can
        )
      )
    )
  )
}

function UnavailableChip() {
  const t = useT()
  return <StatusChip tone="warning">{t('school_roles.unavailable')}</StatusChip>
}

function InactiveChip() {
  const t = useT()
  return (
    <StatusChip tone="neutral" className="border-dashed">
      {t('school_roles.inactive')}
    </StatusChip>
  )
}

function LockMark() {
  const t = useT()
  return (
    <span className="inline-flex shrink-0 text-muted-foreground">
      <Icon name="lock" size={14} />
      <span className="sr-only">{t('school_roles.locked')}</span>
    </span>
  )
}

/** Marks of a column: "Nonaktif", the SIGRAK lock, "Peran Anda" where the operator holds the role. */
function ColumnMarks({ column }: { column: MatrixColumn }) {
  const t = useT()
  return (
    <>
      {!column.available && <InactiveChip />}
      {column.locked && <LockMark />}
      {column.blocked === 'own_role' && (
        <StatusChip tone="neutral" icon="lock">
          {t('school_roles.matrix.own_role_short')}
        </StatusChip>
      )}
    </>
  )
}

/** The cell of `column`, with its pick and picker. */
function Cell({
  power,
  column,
  layout,
  draft,
  can,
  sending,
  onPick,
}: Pick<MatrixProps, 'draft' | 'can' | 'sending' | 'onPick'> & {
  power: MatrixPower
  column: MatrixColumn
  layout: 'table' | 'list'
}) {
  const t = useT()
  const cell = power.cells.find(({ role }) => role === column.role)
  if (!cell) return null
  const editable = matrixCellEditable(column, cell, can)
  return (
    <MatrixCellView
      power={power}
      cell={cell}
      pick={editable ? pickOf(draft, power.key, cell) : null}
      label={t('school_roles.matrix.cell_label', {
        role: t(roleLabel(column.role)),
        power: t(powerLabel(power.key)),
      })}
      editable={editable}
      disabled={sending}
      layout={layout}
      onPick={onPick}
    />
  )
}

/* ----------------------------------------------------------------------
 * Matrix (laptop)
 * -------------------------------------------------------------------- */

function MatrixTable({ roles, groups, ...cells }: MatrixProps) {
  const t = useT()
  return (
    <div
      className="relative max-h-[calc(100dvh-10rem)] overflow-auto rounded-xl border bg-card shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      // Keyboard users scroll the wide matrix (axe: scrollable region).
      tabIndex={0}
      role="region"
      aria-label={t('school_roles.matrix.caption')}
      data-testid="school-roles-table"
    >
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">{t('school_roles.matrix.caption')}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky top-0 left-0 z-30 border-r border-b bg-background px-3 py-3 align-bottom text-xs font-semibold text-muted-foreground"
            >
              {t('school_roles.matrix.power')}
            </th>
            {roles.map((column) => (
              <th
                key={column.role}
                scope="col"
                className="sticky top-0 z-20 min-w-24 border-b bg-background px-2 py-3 text-center align-bottom text-xs font-semibold"
              >
                <span className="flex flex-col items-center gap-1">
                  <ColumnMarks column={column} />
                  <span>{t(roleLabel(column.role))}</span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map(({ group, unavailable, powers }) => (
          <tbody key={group}>
            <tr>
              <th
                scope="colgroup"
                colSpan={roles.length + 1}
                className="border-b bg-muted/60 px-3 py-2 font-bold"
              >
                {/* Stays in view while the matrix scrolls sideways. */}
                <span className="sticky left-3 inline-flex flex-wrap items-center gap-2">
                  {t(`school_roles.groups.${group}`)}
                  {unavailable && <UnavailableChip />}
                  {editableAhead({ group, unavailable, powers }, roles, cells.can) && (
                    <span className="text-sm font-normal text-muted-foreground">
                      {t('school_roles.matrix.unavailable_editable')}
                    </span>
                  )}
                </span>
              </th>
            </tr>
            {powers.map((power) => (
              <tr key={power.key} className="group">
                <th
                  scope="row"
                  className="sticky left-0 z-10 w-60 min-w-48 border-r border-b bg-card px-3 py-2.5 font-medium group-hover:bg-muted"
                >
                  <span className="flex items-center gap-2">
                    <span className="min-w-0">{t(powerLabel(power.key))}</span>
                    {power.locked && <LockMark />}
                    {!power.available && !unavailable && <UnavailableChip />}
                  </span>
                </th>
                {roles.map((column) => (
                  <td
                    key={column.role}
                    className={cn(
                      'border-b px-2 text-center align-middle group-hover:bg-muted/60',
                      column.canChange ? 'py-1.5' : 'py-2.5'
                    )}
                  >
                    <Cell power={power} column={column} layout="table" {...cells} />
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

/* ----------------------------------------------------------------------
 * Phone and tablet: one accordion per role
 * -------------------------------------------------------------------- */

function RoleAccordion({ roles, groups, ...cells }: MatrixProps) {
  const t = useT()
  return (
    <Accordion type="multiple" variant="card" data-testid="school-roles-cards">
      {roles.map((column) => {
        const shown = roleGroupsOf(groups, column, cells.can)
        const own = shown.flatMap(({ powers }) =>
          powers.flatMap((power) => {
            const cell = power.cells.find(({ role }) => role === column.role)
            return cell ? [{ power: power.key, cell }] : []
          })
        )
        const count = own.filter(({ cell }) => cell.scope !== 'none').length
        const unsent = own.filter(
          ({ power, cell }) =>
            matrixCellEditable(column, cell, cells.can) && pickOf(cells.draft, power, cell)
        ).length
        return (
          <AccordionItem key={column.role} value={column.role}>
            <AccordionTrigger>
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                {t(roleLabel(column.role))}
                <ColumnMarks column={column} />
                <StatusChip tone="neutral">
                  {t('school_roles.matrix.power_count', { count: formatNumber(count) })}
                </StatusChip>
                {unsent > 0 && (
                  <StatusChip tone="primary" icon="write">
                    {t('school_roles.matrix.unsent_count', { count: formatNumber(unsent) })}
                  </StatusChip>
                )}
              </span>
            </AccordionTrigger>
            <AccordionContent className="grid gap-4">
              {!column.available && <p>{t('school_roles.inactive_help')}</p>}
              {shown.length === 0 && <p>{t('school_roles.matrix.no_powers')}</p>}
              {shown.map(({ group, unavailable, powers }) => (
                <div key={group}>
                  <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold text-foreground">
                    {t(`school_roles.groups.${group}`)}
                    {unavailable && <UnavailableChip />}
                  </h2>
                  {editableAhead({ group, unavailable, powers }, [column], cells.can) && (
                    <p className="mt-1">{t('school_roles.matrix.unavailable_editable')}</p>
                  )}
                  <dl className="mt-1 divide-y">
                    {powers.map((power) => (
                      <div key={power.key} className="py-3">
                        <dt className="flex items-center gap-2 text-foreground">
                          <span className="min-w-0">{t(powerLabel(power.key))}</span>
                          {power.locked && <LockMark />}
                          {!power.available && !unavailable && <UnavailableChip />}
                        </dt>
                        <dd className="mt-1.5">
                          <Cell power={power} column={column} layout="list" {...cells} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}

/* ----------------------------------------------------------------------
 * Legend
 * -------------------------------------------------------------------- */

function Legend({
  scopes,
  marks,
  inactive,
  unavailable,
}: {
  scopes: RoleScope[]
  marks: MatrixMark[]
  inactive: boolean
  unavailable: boolean
}) {
  const t = useT()
  return (
    <section
      aria-labelledby="legend-title"
      className="rounded-xl border bg-card p-4 text-sm shadow-xs sm:p-6"
    >
      <h2 id="legend-title" className="text-base font-bold">
        {t('school_roles.matrix.legend')}
      </h2>
      <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {scopes.map((scope) => (
          <div key={scope}>
            <dt className="font-semibold">{t(`school_roles.scopes.${scope}`)}</dt>
            <dd className="text-muted-foreground">{t(`school_roles.scope_help.${scope}`)}</dd>
          </div>
        ))}
        <div>
          <dt className="inline-flex items-center gap-1.5 font-semibold">
            <Icon name="lock" size={14} className="text-muted-foreground" />
            {t('school_roles.locked')}
          </dt>
          <dd className="text-muted-foreground">{t('school_roles.matrix.locked_help')}</dd>
        </div>
        {marks.map((mark) => (
          <div key={mark}>
            <dt>
              <MatrixMarkChip mark={mark} />
            </dt>
            <dd className="mt-1 text-muted-foreground">
              {t(`school_roles.matrix.marks.${mark}_help`)}
            </dd>
          </div>
        ))}
        {unavailable && (
          <div>
            <dt>
              <UnavailableChip />
            </dt>
            <dd className="mt-1 text-muted-foreground">
              {t('school_roles.matrix.unavailable_help')}
            </dd>
          </div>
        )}
        {inactive && (
          <div>
            <dt>
              <InactiveChip />
            </dt>
            <dd className="mt-1 text-muted-foreground">{t('school_roles.inactive_help')}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
