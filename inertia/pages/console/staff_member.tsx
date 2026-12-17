import { useRef, useState } from 'react'
import { Form, Link, router } from '@inertiajs/react'
import {
  assignmentScopeState,
  namedScopeOf,
  type NamedScope,
  type ScopeLockReason,
} from '~/components/configuration/staff_scope_draft'
import { historyHref } from '~/components/configuration/feature_draft'
import { Icon } from '~/components/icon'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section, SelectField } from '~/components/section'
import {
  ScopeEditor,
  ScopeSummary,
  emptyScope,
  focusFirstInvalid,
  hasScopeParts,
  scopeErrorsOf,
  scopePayload,
  type RegionOption,
  type RoleScopeRule,
  type SchoolOption,
  type ScopeValue,
} from '~/components/staff/scope_editor'
import { ActionLabel } from '~/components/staff/action_label'
import { Button } from '~/components/ui/button'
import { ResourceHeader } from '~/components/resource/resource_header'
import { ResourceTabPanels, type ResourceTabProps } from '~/components/resource/resource_panels'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { formatDateTime, formatShortDate } from '~/lib/format'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type Assignment = {
  role: string
  regions: RegionOption[]
  schools: SchoolOption[]
  levels: string[]
  fields: string[]
  /** This person may propose a new scope for the assignment (D-580). */
  editable?: boolean
  /** Why not, when the person may propose scopes at all. */
  lockReason?: ScopeLockReason
  /** The scope of the open usulan for this assignment, waiting for Pemilik. */
  pending?: { scope?: Partial<NamedScope> | null } | null
  /** The assignment's scope version, sent back so a change made meanwhile is caught. */
  scopeVersion?: number
}

type SummaryProps = {
  member: { id: number; name: string; email: string; disabled: boolean; createdAt: string }
  twoFactor: TwoFactorState
  assignments: Assignment[]
  recent: { id: number; action: string; role: string | null; at: string; by: string | null }[]
  grantable: string[]
  roleScopes: Record<string, RoleScopeRule>
  fields: string[]
  /** `edit`: grant and revoke roles, account actions; `scope`: may propose scopes at all (D-580). */
  can: { edit: boolean; self: boolean; scope?: boolean }
  /** Levels a school can choose today (D-618). */
  levelOptions: SchoolLevel[]
}

/** Ringkasan props may be left out on the other tabs; the header facts stay. */
type Props = Pick<SummaryProps, 'member'> & Partial<Omit<SummaryProps, 'member'>> & ResourceTabProps

const valueOf = (assignment: Assignment): ScopeValue => ({
  regions: assignment.regions ?? [],
  schools: assignment.schools ?? [],
  levels: assignment.levels ?? [],
  fields: assignment.fields ?? [],
})

/** The usulan's scope as the editor's value; a region without its kind shows by name. */
const pendingValueOf = (scope: Partial<NamedScope> | null | undefined): ScopeValue => {
  const named = namedScopeOf(scope)
  return {
    regions: named.regions.map((region) => {
      const extra = region as Partial<RegionOption>
      return {
        id: region.id,
        name: region.name,
        kind: extra.kind ?? '',
        parentName: extra.parentName ?? null,
      }
    }),
    schools: named.schools.map((school) => ({
      id: school.id,
      name: school.name,
      npsn: (school as Partial<SchoolOption>).npsn ?? null,
    })),
    levels: named.levels,
    fields: named.fields,
  }
}

/**
 * Konsol /staf/{id} (R2-01): one staff member's roles, each with its
 * own scope (D-338), adding and removing roles, the account status and
 * the set-password link, and the latest logged changes. Granting,
 * removing and account actions need `staff.manage`; owner and admin
 * accounts need `staff.manage_high`; nobody changes their own (the
 * server refuses too). A scope change is an usulan through the change
 * flow (D-580): "Ubah cakupan" leads to the Ringkasan, a waiting usulan
 * shows the current and proposed scope, and a locked scope says why.
 */
export default function ConsoleStaffMember(props: Props) {
  const { member, can } = props
  const t = useT()

  return (
    <>
      <ResourceHeader
        name={member.name}
        eyebrow={t('console_resource.eyebrows.staff_member')}
        icon="user"
        tone="category-2"
        back={{ href: '/staf', label: t('staff.member.back') }}
        description={<span className="break-all">{member.email}</span>}
        status={
          member.disabled ? (
            <StatusChip tone="neutral">{t('staff.list.disabled')}</StatusChip>
          ) : (
            <StatusChip tone="success">{t('staff.list.active')}</StatusChip>
          )
        }
      >
        {can?.self && (
          <p className="mt-2 text-sm text-muted-foreground">{t('staff.member.self_note')}</p>
        )}
        {can && !can.self && !can.edit && (
          <p className="mt-2 text-sm text-muted-foreground">{t('staff.member.locked_note')}</p>
        )}
      </ResourceHeader>
      <ResourceTabPanels
        props={props}
        record={member.name}
        summary={() =>
          props.assignments && props.can && props.roleScopes ? (
            <StaffMemberSummary {...(props as SummaryProps)} />
          ) : null
        }
      />
    </>
  )
}

function StaffMemberSummary({
  member,
  twoFactor,
  assignments,
  recent,
  grantable,
  roleScopes,
  fields,
  levelOptions,
  can,
}: SummaryProps) {
  const t = useT()
  const base = `/staf/${member.id}`
  const [editing, setEditing] = useState<Assignment | null>(null)

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-4">
          <Section
            title={t('staff.member.roles_title')}
            description={t('staff.member.roles_intro')}
          >
            {assignments.length === 0 ? (
              <p className="text-muted-foreground">{t('staff.member.no_roles')}</p>
            ) : (
              <ul className="divide-y">
                {assignments.map((assignment) => {
                  const rule = roleScopes[assignment.role]
                  const roleName = t(`staff.roles.${assignment.role}`)
                  const state = assignmentScopeState(assignment, can)
                  const scoped = rule !== undefined && hasScopeParts(rule)
                  return (
                    <li
                      key={assignment.role}
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
                      data-testid={`assignment-${assignment.role}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{roleName}</p>
                          {state.waiting && (
                            <StatusChip tone="info" icon>
                              {t('staff.member.scope_waiting')}
                            </StatusChip>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {t(`staff.role_notes.${assignment.role}`)}
                        </p>
                        {state.waiting ? (
                          <PendingScope
                            rule={rule}
                            current={valueOf(assignment)}
                            proposed={pendingValueOf(assignment.pending?.scope)}
                          />
                        ) : (
                          <p className="mt-1 text-sm">
                            <span className="text-muted-foreground">
                              {t('staff.scope.title')}:{' '}
                            </span>
                            <ScopeSummary rule={rule} value={valueOf(assignment)} />
                          </p>
                        )}
                        {scoped && state.lockReason && (
                          <p
                            className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground"
                            data-testid="scope-lock"
                          >
                            <Icon name="lock" size={14} className="mt-0.5 shrink-0" />
                            <span>{t(`staff.member.scope_lock.${state.lockReason}`)}</span>
                          </p>
                        )}
                        {scoped && (
                          <Link
                            href={historyHref(`${member.id}:${assignment.role}`, 'staff_scope')}
                            aria-label={t('staff.member.scope_history_label', { role: roleName })}
                            className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline sm:min-h-8"
                            data-testid={`scope-history-${assignment.role}`}
                          >
                            <Icon name="activity" size={16} />
                            {t('staff.member.scope_history')}
                          </Link>
                        )}
                      </div>
                      {(can.edit || (scoped && state.canEdit)) && (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          {scoped && state.canEdit && (
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={t('staff.member.edit_scope_label', { role: roleName })}
                              onClick={() => setEditing(assignment)}
                            >
                              {t('staff.member.edit_scope')}
                            </Button>
                          )}
                          {can.edit && (
                            <ConfirmAction
                              action={`${base}/peran/${assignment.role}/cabut`}
                              label={t('staff.member.revoke')}
                              ariaLabel={t('staff.member.revoke_label', { role: roleName })}
                              variant="ghost"
                              size="sm"
                              title={t('staff.member.revoke_title', {
                                role: roleName,
                                name: member.name,
                              })}
                              description={t('staff.member.revoke_body')}
                              confirmLabel={t('staff.member.revoke_confirm', { role: roleName })}
                            />
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </Section>

          {can.edit && (
            <GrantRole
              key={grantable.join(',')}
              action={`${base}/peran`}
              grantable={grantable}
              roleScopes={roleScopes}
              fields={fields}
              levelOptions={levelOptions}
            />
          )}
        </div>

        <div className="space-y-4">
          <Section title={t('staff.member.account_title')}>
            <p className="mb-1">
              {member.disabled
                ? t('staff.member.status_disabled')
                : t('staff.member.status_active')}
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
              {t('staff.member.since', { date: formatShortDate(member.createdAt) })}
            </p>
            {can.edit && (
              <div className="space-y-4">
                {member.disabled ? (
                  <Form
                    action={`${base}/aktifkan`}
                    method="post"
                    options={{ preserveScroll: true }}
                  >
                    {({ processing }) => (
                      <Button type="submit" variant="outline" disabled={processing}>
                        {t('staff.member.enable')}
                      </Button>
                    )}
                  </Form>
                ) : (
                  <>
                    <div>
                      <Form
                        action={`${base}/kirim-tautan`}
                        method="post"
                        options={{ preserveScroll: true }}
                      >
                        {({ processing }) => (
                          <Button type="submit" variant="outline" disabled={processing}>
                            {t('staff.member.resend')}
                          </Button>
                        )}
                      </Form>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {t('staff.member.resend_hint')}
                      </p>
                    </div>
                    <ConfirmAction
                      action={`${base}/nonaktifkan`}
                      label={t('staff.member.disable')}
                      title={t('staff.member.disable_title', { name: member.name })}
                      description={t('staff.member.disable_body')}
                      confirmLabel={t('staff.member.disable_confirm', { name: member.name })}
                    />
                  </>
                )}
              </div>
            )}
          </Section>

          <TwoFactorSection member={member} twoFactor={twoFactor} self={can.self} />

          <Section title={t('staff.member.recent_title')}>
            {recent.length === 0 ? (
              <p className="text-muted-foreground">{t('staff.member.recent_empty')}</p>
            ) : (
              <ul className="space-y-3">
                {recent.map((entry) => (
                  <li key={entry.id} className="text-sm">
                    <p className="font-medium">
                      <ActionLabel action={entry.action} role={entry.role} />
                    </p>
                    <p className="text-muted-foreground">
                      {formatDateTime(entry.at)} · {entry.by ?? t('staff.audit.system')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>

      {editing && roleScopes[editing.role] && (
        <ScopeDialog
          key={editing.role}
          assignment={editing}
          rule={roleScopes[editing.role]}
          fields={fields}
          levelOptions={levelOptions}
          action={`${base}/peran/${editing.role}`}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

/**
 * An open usulan for one assignment's scope (D-580): the scope in force
 * and the proposed one, and a link to Persetujuan where Pemilik decides.
 */
function PendingScope({
  rule,
  current,
  proposed,
}: {
  rule: RoleScopeRule | undefined
  current: ScopeValue
  proposed: ScopeValue
}) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  return (
    <div
      className="mt-2 space-y-2 rounded-lg border bg-muted/40 p-3 text-sm"
      data-testid="scope-pending"
    >
      <dl className="grid gap-x-3 gap-y-1 sm:grid-cols-[auto_minmax(0,1fr)]">
        <dt className="text-muted-foreground">{t('staff.member.scope_current')}</dt>
        <dd className="break-words">
          <ScopeSummary rule={rule} value={current} />
        </dd>
        <dt className="text-muted-foreground">{t('staff.member.scope_proposed')}</dt>
        <dd className="font-semibold break-words text-primary">
          <ScopeSummary rule={rule} value={proposed} />
        </dd>
      </dl>
      <p className="text-muted-foreground">{t('staff.member.scope_waiting_note')}</p>
      {mayOpenApprovals ? (
        <Link
          href="/persetujuan"
          className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline sm:min-h-0"
        >
          {t('staff.member.scope_waiting_link')}
        </Link>
      ) : (
        // No right to open Persetujuan (D-594): the plain fact, no link.
        <p className="font-semibold" data-testid="scope-waiting-owner">
          {t('nav.approvals_waiting_owner')}
        </p>
      )}
    </div>
  )
}

type TwoFactorState = { enabled: boolean; required: boolean; canReset: boolean }

/**
 * The member's 2FA (R2-02, D-343) and "Atur ulang 2FA" for staff with
 * `staff.reset_2fa`, never on themselves; the reset is logged.
 */
function TwoFactorSection({
  member,
  twoFactor,
  self,
}: {
  member: Props['member']
  twoFactor: TwoFactorState
  self: boolean
}) {
  const t = useT()
  return (
    <Section
      title={t('two_factor.staff.title')}
      actions={
        twoFactor.enabled ? (
          <StatusChip tone="success">{t('two_factor.staff.on')}</StatusChip>
        ) : (
          <StatusChip tone={twoFactor.required ? 'warning' : 'neutral'}>
            {t('two_factor.staff.off')}
          </StatusChip>
        )
      }
    >
      {!twoFactor.enabled && (
        <p className="text-sm text-muted-foreground">
          {twoFactor.required
            ? t('two_factor.staff.required_off')
            : t('two_factor.staff.optional_off')}
        </p>
      )}
      {self && <p className="text-sm text-muted-foreground">{t('two_factor.staff.self_note')}</p>}
      {twoFactor.canReset && (
        <div className={twoFactor.enabled && !self ? '' : 'mt-4'}>
          <ConfirmAction
            action={`/staf/${member.id}/atur-ulang-2fa`}
            label={t('two_factor.staff.reset')}
            title={t('two_factor.staff.reset_title', { name: member.name })}
            description={t('two_factor.staff.reset_body')}
            confirmLabel={t('two_factor.staff.reset_confirm')}
          />
        </div>
      )}
    </Section>
  )
}

function ScopeDialog({
  assignment,
  rule,
  fields,
  levelOptions,
  action,
  onClose,
}: {
  assignment: Assignment
  rule: RoleScopeRule
  fields: string[]
  levelOptions: SchoolLevel[]
  action: string
  onClose: () => void
}) {
  const t = useT()
  const [scope, setScope] = useState<ScopeValue>(valueOf(assignment))
  const [processing, setProcessing] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const bodyRef = useRef<HTMLDivElement>(null)
  const roleName = t(`staff.roles.${assignment.role}`)

  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t('staff.member.edit_scope_title', { role: roleName })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button
            disabled={processing}
            onClick={() =>
              router.post(
                action,
                {
                  ...scopePayload(scope, rule),
                  // The version the person saw; the server refuses the change when it moved (D-580).
                  ...(assignment.scopeVersion !== undefined
                    ? { base_version: assignment.scopeVersion }
                    : {}),
                },
                {
                  preserveScroll: true,
                  onStart: () => {
                    setProcessing(true)
                    setErrors({})
                  },
                  onFinish: () => setProcessing(false),
                  onSuccess: onClose,
                  onError: (next) => {
                    setErrors(next)
                    focusFirstInvalid(bodyRef.current)
                  },
                }
              )
            }
            data-testid="scope-review"
          >
            {t('staff.member.save_scope')}
          </Button>
        </>
      }
    >
      <div
        ref={bodyRef}
        className="max-h-[60dvh] overflow-y-auto px-4 pb-2 sm:max-h-[65dvh] sm:px-0"
      >
        <p className="mb-4 text-sm text-muted-foreground">{t('staff.member.scope_flow_note')}</p>
        <ScopeEditor
          rule={rule}
          fields={fields}
          levelOptions={levelOptions}
          value={scope}
          onChange={setScope}
          errors={scopeErrorsOf(errors)}
        />
      </div>
    </ResponsiveDialog>
  )
}

function GrantRole({
  action,
  grantable,
  roleScopes,
  fields,
  levelOptions,
}: {
  action: string
  grantable: string[]
  roleScopes: Record<string, RoleScopeRule>
  fields: string[]
  levelOptions: SchoolLevel[]
}) {
  const t = useT()
  // Start on a role without high powers, so Pemilik is never one tap away.
  const [role, setRole] = useState(
    grantable.find((value) => value !== 'owner' && value !== 'admin') ?? grantable[0] ?? ''
  )
  const [scope, setScope] = useState<ScopeValue>(emptyScope)
  const [processing, setProcessing] = useState(false)
  // Field errors of a refused grant (role, levels, fields, places), shown at their fields.
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const rule = roleScopes[role]

  return (
    <Section title={t('staff.member.grant_title')}>
      {grantable.length === 0 ? (
        <p className="text-muted-foreground">{t('staff.member.grant_none')}</p>
      ) : (
        <form
          ref={formRef}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            router.post(
              action,
              { role, ...(rule ? scopePayload(scope, rule) : {}) },
              {
                preserveScroll: true,
                onStart: () => {
                  setProcessing(true)
                  setErrors({})
                },
                onFinish: () => setProcessing(false),
                onSuccess: () => setScope(emptyScope),
                onError: (next) => {
                  setErrors(next)
                  focusFirstInvalid(formRef.current)
                },
              }
            )
          }}
        >
          <SelectField
            label={t('staff.member.grant_role')}
            name="role"
            defaultValue={role}
            error={errors.role}
            onChange={(value) => {
              setRole(value)
              setScope(emptyScope)
              setErrors({})
            }}
            options={grantable.map((value) => ({ value, label: t(`staff.roles.${value}`) }))}
          />
          {role && <p className="text-sm text-muted-foreground">{t(`staff.role_notes.${role}`)}</p>}
          {rule && (
            <ScopeEditor
              rule={rule}
              fields={fields}
              levelOptions={levelOptions}
              value={scope}
              onChange={setScope}
              errors={scopeErrorsOf(errors)}
            />
          )}
          <Button type="submit" disabled={processing || !role}>
            {t('staff.member.grant_submit')}
          </Button>
        </form>
      )}
    </Section>
  )
}
