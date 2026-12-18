import { Form } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { Section, SelectField } from '~/components/section'
import { TextField } from '~/components/text_field'
import { TrialForm } from '~/components/trial_form'
import { Button } from '~/components/ui/button'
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

type Role = 'principal' | 'operator' | 'teacher'

type SummaryProps = {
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
    name: string
    email: string
    role: Role
    status: 'active' | 'ended'
    startedOn: string
  }[]
  invitations: {
    publicId: string
    email: string
    role: Role
    state: 'open' | 'expired' | 'accepted'
    sentAt: string
    expiresAt: string
  }[]
  can: {
    manageInvitations: boolean
    manageTrials: boolean
    extendTrials: boolean
    openSchool: boolean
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
 * and its tabs. Ringkasan holds members, invitations (invite any role,
 * send again, cancel), the beta period and the trial length (D-182,
 * D-459); Pengaturan, Aktivitas and Riwayat versi are shared parts.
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
  invitations,
  can,
  trialExtendMaxDays,
  extendDefaultDays,
  inviteDefaultRole,
  invitationValidDays,
}: SummaryProps) {
  const t = useT()
  const base = `/sekolah/${school.id}`

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section title={t('console.school.members_title')}>
        {members.length === 0 ? (
          <p className="text-muted-foreground">{t('console.school.members_empty')}</p>
        ) : (
          <ul className="divide-y">
            {members.map((member) => (
              <li key={member.publicId} className="py-3">
                <p className="font-semibold">{member.name}</p>
                <p className="text-sm break-all text-muted-foreground">{member.email}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`accounts.roles.${member.role}`)} · {t(`accounts.statuses.${member.status}`)} ·{' '}
                  {t('console.school.since', { date: formatShortDate(member.startedOn) })}
                </p>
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
            <Form
              action={`${base}/undangan`}
              method="post"
              resetOnSuccess
              options={{ preserveScroll: true }}
              className="space-y-3"
            >
              {({ errors, processing }) => (
                <>
                  <TextField
                    label={t('auth.fields.email')}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="off"
                    required
                    error={errors.email}
                  />
                  <SelectField
                    label={t('console.school.role_label')}
                    name="role"
                    defaultValue={
                      inviteDefaultRole && INVITE_ROLES.includes(inviteDefaultRole)
                        ? inviteDefaultRole
                        : 'operator'
                    }
                    error={errors.role}
                    options={INVITE_ROLES.map((role) => ({
                      value: role,
                      label: t(`accounts.roles.${role}`),
                    }))}
                  />
                  <Button type="submit" disabled={processing}>
                    {t('console.school.invite_action')}
                  </Button>
                </>
              )}
            </Form>
          </Section>
        )}

        <Section title={t('console.school.invitations_title')}>
          {invitations.length === 0 ? (
            <p className="text-muted-foreground">{t('console.school.invitations_empty')}</p>
          ) : (
            <ul className="divide-y">
              {invitations.map((invitation) => (
                <li
                  key={invitation.publicId}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold break-all">{invitation.email}</p>
                    <p className="text-sm text-muted-foreground">
                      {t(`accounts.roles.${invitation.role}`)} ·{' '}
                      {t(`accounts.invitation_states.${invitation.state}`)} ·{' '}
                      {t('accounts.teachers.expires_on', {
                        date: formatShortDate(invitation.expiresAt),
                      })}
                    </p>
                  </div>
                  {can.manageInvitations && (
                    <div className="flex gap-2">
                      <Form
                        action={`${base}/undangan/${invitation.publicId}/kirim-ulang`}
                        method="post"
                        options={{ preserveScroll: true }}
                      >
                        {({ processing }) => (
                          <Button type="submit" variant="outline" size="sm" disabled={processing}>
                            {t('accounts.teachers.resend')}
                          </Button>
                        )}
                      </Form>
                      <ConfirmAction
                        action={`${base}/undangan/${invitation.publicId}/batal`}
                        label={t('accounts.teachers.cancel')}
                        variant="ghost"
                        size="sm"
                        title={t('accounts.teachers.cancel_confirm', { email: invitation.email })}
                        description={t('accounts.teachers.cancel_confirm_body')}
                        confirmLabel={t('accounts.teachers.cancel_confirm_action')}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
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
  )
}
