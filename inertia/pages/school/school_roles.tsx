import { Link, usePage } from '@inertiajs/react'
import {
  heldGroupsOf,
  powerGroupsOf,
  scopeOf,
  usedScopesOf,
  type MatrixPower,
  type MatrixRole,
  type PowerGroup,
  type RoleScope,
} from '~/components/accounts/added_roles'
import type { AddedRoleState } from '~/components/accounts/types'
import { SCHOOL_SETTINGS_PATH } from '~/components/configuration/print_draft'
import {
  SchoolSettingsTabs,
  useSchoolSettingsTabs,
} from '~/components/configuration/school_settings_tabs'
import { Icon } from '~/components/icon'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'

type RoleColumn = {
  role: MatrixRole
  kind: 'base' | 'derived' | 'added'
  /** Principal and operator: the column is fixed by SIGRAK. */
  locked: boolean
  /** False for an added role whose switch is off for the school ("Nonaktif"). */
  available: boolean
}

type Props = {
  roles: RoleColumn[]
  addedRoles: AddedRoleState[]
  powers: MatrixPower[]
}

const roleLabel = (role: MatrixRole) => `school_roles.roles.${role}`
const powerLabel = (key: string) => `school_roles.powers.${key.replaceAll('.', '_')}.label`

/**
 * Sekolah /peran-sekolah (RS-92 part b1, D-690): what every school role
 * may do, read only until part b2. From 1024 px a matrix with a sticky
 * first column and header, one scope in words per cell; smaller screens
 * get one accordion per role with only the powers it holds. "Belum
 * tersedia" marks a power whose feature is not on here, "Nonaktif" an
 * added role whose switch is off, a lock what SIGRAK fixes. Operator and
 * principal.
 */
export default function SchoolRoles({ roles, powers }: Props) {
  const t = useT()
  const wide = useMediaQuery(SIDEBAR_QUERY, true)
  const tabs = useSchoolSettingsTabs()
  const operator = (usePage().props as { role?: string | null }).role === 'operator'
  const groups = powerGroupsOf(powers)

  return (
    <>
      <PageHeader
        title={t('school_roles.matrix.title')}
        description={t('school_roles.matrix.intro')}
        back={tabs ? undefined : { href: SCHOOL_SETTINGS_PATH, label: t('nav.school_settings') }}
        actions={
          operator ? (
            <Button asChild variant="outline">
              <Link href="/guru" data-testid="manage-roles-link">
                <Icon name="teachers" />
                {t('school_roles.matrix.manage_link')}
              </Link>
            </Button>
          ) : undefined
        }
      />
      <SchoolSettingsTabs active="roles" />

      <div className="grid gap-4">
        <Alert variant="info" data-testid="matrix-read-only">
          <AlertDescription>{t('school_roles.matrix.read_only')}</AlertDescription>
        </Alert>
        {wide ? (
          <MatrixTable roles={roles} groups={groups} />
        ) : (
          <RoleAccordion roles={roles} groups={groups} />
        )}
        <Legend
          scopes={usedScopesOf(powers)}
          inactive={roles.some((column) => !column.available)}
          unavailable={powers.some((power) => !power.available)}
        />
      </div>
    </>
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

/* ----------------------------------------------------------------------
 * Matrix (laptop)
 * -------------------------------------------------------------------- */

function MatrixTable({ roles, groups }: { roles: RoleColumn[]; groups: PowerGroup[] }) {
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
                  {!column.available && <InactiveChip />}
                  {column.locked && <LockMark />}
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
                    className="border-b px-2 py-2.5 text-center align-middle group-hover:bg-muted/60"
                  >
                    <ScopeText scope={scopeOf(power, column.role)} />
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

function ScopeText({ scope }: { scope: RoleScope }) {
  const t = useT()
  if (scope !== 'none') return <span>{t(`school_roles.scopes.${scope}`)}</span>
  return (
    <span className="text-muted-foreground">
      <span aria-hidden>–</span>
      <span className="sr-only">{t('school_roles.scopes.none')}</span>
    </span>
  )
}

/* ----------------------------------------------------------------------
 * Phone and tablet: one accordion per role
 * -------------------------------------------------------------------- */

function RoleAccordion({ roles, groups }: { roles: RoleColumn[]; groups: PowerGroup[] }) {
  const t = useT()
  return (
    <Accordion type="multiple" variant="card" data-testid="school-roles-cards">
      {roles.map((column) => {
        const held = heldGroupsOf(groups, column.role)
        const count = held.reduce((sum, { powers }) => sum + powers.length, 0)
        return (
          <AccordionItem key={column.role} value={column.role}>
            <AccordionTrigger>
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                {t(roleLabel(column.role))}
                {column.locked && <LockMark />}
                {!column.available && <InactiveChip />}
                <StatusChip tone="neutral">
                  {t('school_roles.matrix.power_count', { count: formatNumber(count) })}
                </StatusChip>
              </span>
            </AccordionTrigger>
            <AccordionContent className="grid gap-4">
              {!column.available && <p>{t('school_roles.inactive_help')}</p>}
              {held.length === 0 && <p>{t('school_roles.matrix.no_powers')}</p>}
              {held.map(({ group, unavailable, powers }) => (
                <div key={group}>
                  <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold text-foreground">
                    {t(`school_roles.groups.${group}`)}
                    {unavailable && <UnavailableChip />}
                  </h2>
                  <dl className="mt-1 divide-y">
                    {powers.map((power) => (
                      <div key={power.key} className="py-2">
                        <dt className="flex items-center gap-2 text-foreground">
                          <span className="min-w-0">{t(powerLabel(power.key))}</span>
                          {power.locked && <LockMark />}
                          {!power.available && !unavailable && <UnavailableChip />}
                        </dt>
                        <dd className="text-muted-foreground">
                          {t(`school_roles.scopes.${scopeOf(power, column.role)}`)}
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
  inactive,
  unavailable,
}: {
  scopes: RoleScope[]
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
