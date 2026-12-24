import { useState } from 'react'
import { Section } from '~/components/section'
import { TrialForm } from '~/components/trial_form'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { AccountCreation } from '~/components/accounts/account_creation'
import { InvitationList, type OpenInvitation } from '~/components/accounts/invitation_list'
import { ManageRolesDialog } from '~/components/accounts/manage_roles_dialog'
import { OnceShownResults } from '~/components/accounts/once_shown'
import { ResetPasswordDialog } from '~/components/accounts/reset_password_dialog'
import { RoleChips } from '~/components/accounts/role_chips'
import type {
  AddedRoleState,
  CreationMethod,
  MembershipRole,
  OnceShownProps,
} from '~/components/accounts/types'
import { BetaPeriod } from '~/components/early_access/beta_extend_form'
import { type ResourceAction, ResourceHeader } from '~/components/resource/resource_header'
import {
  ResourceTabPanels,
  resourceTabsOf,
  type ResourceTabProps,
} from '~/components/resource/resource_panels'
import { CONTEXT_PARAM } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'
import { sharedElementName } from '~/lib/motion'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type SummaryProps = OnceShownProps & {
  school: {
    id: number
    name: string
    npsn: string | null
    level: SchoolLevel
    trialDays: number | null
    trialExtendedUntil: string | null
    betaEndsAt: string | null
  }
  defaultTrialDays: number
  members: {
    publicId: string
    /** For the password reset (`/pengguna/{userId}/atur-ulang-kata-sandi`). */
    userId: number
    name: string
    /** An account has an email, a username or both (D-688). */
    email: string | null
    username: string | null
    role: MembershipRole
    status: 'active' | 'ended'
    startedOn: string
    /** On an active teacher row: the added roles the person holds, with their switch (D-690). */
    addedRoles: AddedRoleState[]
  }[]
  /** The added roles in the fixed order; only an available one may be given. */
  roleChoices: AddedRoleState[]
  invitations: (OpenInvitation & { role: MembershipRole })[]
  /** The ways this school allows to make an account (`accounts.creation_methods`, D-688). */
  creationMethods: CreationMethod[]
  can: {
    manageInvitations: boolean
    manageTrials: boolean
    extendTrials: boolean
    openSchool: boolean
    /** Giving and removing the added roles (D-691). */
    manageRoles: boolean
  }
  trialExtendMaxDays: number
  /** Prefills of the "Tambah hari" forms (`trial.extend_default_days`, `early_access.extend_default_days`). */
  extendDefaultDays: { trial: number; beta: number }
  supportSessionHours: number
  /** Role the invite form starts with (`console.school.invite_default_role`). */
  inviteDefaultRole?: InviteRole
  /**
   * How long this school's invitation links stay valid (`accounts.invitation_valid_days`);
   * null only on the other tabs, where the card is not shown.
   */
  invitationValidDays: number | null
}

/** Ringkasan props may be left out on the other tabs; the header facts stay. */
type Props = Pick<SummaryProps, 'school'> & Partial<Omit<SummaryProps, 'school'>> & ResourceTabProps

const INVITE_ROLES = ['operator', 'principal', 'teacher'] as const
type InviteRole = (typeof INVITE_ROLES)[number]

/**
 * Konsol /sekolah/{id} (admin-panel.md §17, D-591): the school's header
 * and its tabs. Ringkasan holds members (with a password reset, D-688,
 * and their added roles, given and removed here too, D-691),
 * making an account of any role in the ways the school allows (email
 * invitation, WhatsApp link, username with an initial password; the
 * result shows once), the open invitations (send again, cancel), the
 * beta period and the trial length (D-182, D-459); Pengaturan, Aktivitas and Riwayat versi are shared parts.
 * Other tabs may leave the Ringkasan props out.
 */
export default function ConsoleSchool(props: Props) {
  const { school, can, supportSessionHours } = props
  const t = useT()
  const { tab, tabs } = resourceTabsOf(props)
  const actions: ResourceAction[] = []
  // The Pengaturan tab has the same button next to the values; one is enough there.
  if (tabs.includes('pengaturan') && tab !== 'pengaturan') {
    actions.push({
      id: 'settings',
      label: t('console_resource.header.edit_settings'),
      icon: 'settings',
      href: `/pengaturan?${CONTEXT_PARAM}=sekolah-${school.id}`,
      testId: 'school-edit-settings',
    })
  }
  if (can?.openSchool && supportSessionHours !== undefined) {
    actions.push({
      id: 'support-session',
      label: t('nav.support_session.start'),
      icon: 'school-view',
      confirm: {
        action: `/sekolah/${school.id}/lihat`,
        title: `${t('nav.support_session.start')}: ${school.name}`,
        description: t('nav.support_session.start_hint', { hours: supportSessionHours }),
        confirmLabel: t('nav.support_session.start'),
        preserveScroll: false,
      },
      testId: 'school-support-session',
    })
  }

  return (
    <>
      <ResourceHeader
        name={school.name}
        eyebrow={t('console_resource.eyebrows.school')}
        icon="school"
        tone="category-5"
        titleTransitionName={sharedElementName('school-name', school.id)}
        back={{ href: '/sekolah', label: t('console.school.back') }}
        actions={actions}
        description={`${t(`console.levels.${school.level}`)} · ${
          school.npsn
            ? t('console.schools.npsn', { npsn: school.npsn })
            : t('console.schools.no_npsn')
        }`}
      />
      <ResourceTabPanels
        props={props}
        record={school.name}
        summary={() =>
          props.members && props.invitations && props.can ? (
            <SchoolSummary {...(props as SummaryProps)} />
          ) : null
        }
      />
    </>
  )
}

function SchoolSummary({
  school,
  defaultTrialDays,
  members,
  roleChoices,
  invitations,
  can,
  trialExtendMaxDays,
  extendDefaultDays,
  inviteDefaultRole,
  invitationValidDays,
  creationMethods,
  issuedPassword,
  whatsAppLink,
}: SummaryProps) {
  const t = useT()
  const base = `/sekolah/${school.id}`
  const [resetting, setResetting] = useState<{ userId: number; name: string } | null>(null)
  const [managing, setManaging] = useState<SummaryProps['members'][number] | null>(null)

  return (
    <>
      <OnceShownResults issuedPassword={issuedPassword} whatsAppLink={whatsAppLink} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={t('console.school.members_title')}>
          {members.length === 0 ? (
            <p className="text-muted-foreground">{t('console.school.members_empty')}</p>
          ) : (
            <ul className="divide-y">
              {members.map((member) => (
                <li
                  key={member.publicId}
                  className="flex flex-col gap-2 py-3 2xl:flex-row 2xl:items-center 2xl:gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{member.name}</p>
                    {member.username && (
                      <p className="font-mono text-sm break-all">{member.username}</p>
                    )}
                    {member.email && (
                      <p className="text-sm break-all text-muted-foreground">{member.email}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {t(`accounts.roles.${member.role}`)} ·{' '}
                      {t(`accounts.statuses.${member.status}`)} ·{' '}
                      {t('console.school.since', { date: formatShortDate(member.startedOn) })}
                    </p>
                    {member.addedRoles.length > 0 && (
                      <div className="mt-2">
                        <RoleChips roles={member.addedRoles} />
                      </div>
                    )}
                  </div>
                  {member.status === 'active' && (
                    <div className="flex flex-wrap gap-2 2xl:shrink-0">
                      {can.manageRoles && member.role === 'teacher' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={t('school_roles.manage.action_for', { name: member.name })}
                          onClick={() => setManaging(member)}
                          data-testid="member-roles"
                        >
                          <Icon name="access" />
                          {t('school_roles.manage.action')}
                        </Button>
                      )}
                      {can.manageInvitations && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={t('accounts.reset.action_for', { name: member.name })}
                          onClick={() => setResetting({ userId: member.userId, name: member.name })}
                          data-testid="member-reset"
                        >
                          <Icon name="key" />
                          {t('accounts.reset.action_short')}
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <div className="space-y-4">
          {can.manageInvitations && (
            <Section
              title={t('console.school.invite_title')}
              description={
                invitationValidDays === null
                  ? t('console.school.invite_intro_plain')
                  : t('console.school.invite_intro', { days: invitationValidDays })
              }
            >
              <AccountCreation
                methods={creationMethods}
                base={base}
                roles={{
                  options: INVITE_ROLES,
                  defaultRole:
                    inviteDefaultRole && INVITE_ROLES.includes(inviteDefaultRole)
                      ? inviteDefaultRole
                      : 'operator',
                }}
              />
            </Section>
          )}

          <Section title={t('console.school.invitations_title')}>
            <InvitationList
              invitations={invitations}
              base={base}
              canManage={can.manageInvitations}
            />
          </Section>

          {school.betaEndsAt && (
            <Section
              title={t('early_access.beta.title')}
              description={t('early_access.beta.extend_hint')}
            >
              <BetaPeriod
                endsAt={school.betaEndsAt}
                action={`${base}/akses-awal`}
                canExtend={can.manageTrials || can.extendTrials}
                maxDays={can.manageTrials ? 365 : trialExtendMaxDays}
                defaultDays={extendDefaultDays.beta}
              />
            </Section>
          )}

          <Section title={t('console.trial.title')} description={t('console.trial.school_intro')}>
            <p className="mb-3" data-testid="school-trial">
              {school.trialDays
                ? t('console.trial.current_school', { days: school.trialDays })
                : t('console.trial.current_default', { days: defaultTrialDays })}
            </p>
            {school.trialExtendedUntil && (
              <p className="mb-3" data-testid="school-trial-extension">
                {new Date(school.trialExtendedUntil) > new Date()
                  ? t('accounts.trial.school_extended', {
                      date: formatShortDate(school.trialExtendedUntil),
                    })
                  : t('accounts.trial.school_extension_ended', {
                      date: formatShortDate(school.trialExtendedUntil),
                    })}
              </p>
            )}
            {(can.manageTrials || can.extendTrials) && (
              <p className="mb-3 text-sm text-muted-foreground">
                {t('accounts.trial.school_extend_hint')}
              </p>
            )}
            {can.manageTrials ? (
              <TrialForm action={`${base}/uji-coba`} defaultDays={extendDefaultDays.trial} />
            ) : (
              can.extendTrials && (
                <TrialForm
                  action={`${base}/uji-coba`}
                  extendMaxDays={trialExtendMaxDays}
                  defaultDays={extendDefaultDays.trial}
                />
              )
            )}
          </Section>
        </div>
      </div>
      <ResetPasswordDialog
        target={
          resetting
            ? {
                action: `/pengguna/${resetting.userId}/atur-ulang-kata-sandi`,
                name: resetting.name,
              }
            : null
        }
        onClose={() => setResetting(null)}
        note={t('accounts.reset.console_result_note')}
      />
      <ManageRolesDialog
        target={
          managing
            ? {
                action: `${base}/anggota/${managing.publicId}/peran`,
                name: managing.name,
                held: managing.addedRoles,
              }
            : null
        }
        choices={roleChoices}
        onClose={() => setManaging(null)}
        staff
      />
    </>
  )
}
