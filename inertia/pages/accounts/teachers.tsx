import { useState } from 'react'
import { Link } from '@inertiajs/react'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { AccountCreation } from '~/components/accounts/account_creation'
import { InvitationList, type OpenInvitation } from '~/components/accounts/invitation_list'
import { ManageRolesDialog } from '~/components/accounts/manage_roles_dialog'
import { OnceShownResults } from '~/components/accounts/once_shown'
import { ResetPasswordDialog } from '~/components/accounts/reset_password_dialog'
import { RoleChips } from '~/components/accounts/role_chips'
import type { AddedRoleState, CreationMethod, OnceShownProps } from '~/components/accounts/types'
import { SCHOOL_ROLES_PATH } from '~/components/configuration/school_settings_tabs'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

type Teacher = {
  publicId: string
  name: string
  /** An account has an email, a username or both (D-688). */
  email: string | null
  username: string | null
  startedOn: string
  /** False for a teacher who is also the principal or an operator here: Tim SIGRAK resets them. */
  canReset: boolean
  /** The operator's own account: Tim SIGRAK gives or removes its roles (D-691). */
  isSelf: boolean
  /** Guru piket, Wakil kepala and Guru BK the teacher holds, with their switch (D-690). */
  addedRoles: AddedRoleState[]
}

type Props = OnceShownProps & {
  creationMethods: CreationMethod[]
  /** The added roles in the fixed order; only an available one may be given. */
  roleChoices: AddedRoleState[]
  teachers: Teacher[]
  invitations: OpenInvitation[]
}

/**
 * /guru (operator, D-182, D-688): make teacher accounts in the ways the
 * school allows (email invitation, WhatsApp link, username with an
 * initial password), see the open invitations (send again, a new
 * WhatsApp link, cancel) and the active teachers, and reset a teacher's
 * password. A new initial password or WhatsApp link shows once at the
 * top of the page. "Atur peran" gives and removes the added roles
 * (D-690, D-691); on the operator's own account it only shows them.
 */
export default function Teachers({
  creationMethods,
  roleChoices,
  teachers,
  invitations,
  issuedPassword,
  whatsAppLink,
}: Props) {
  const t = useT()
  const [resetting, setResetting] = useState<Teacher | null>(null)
  const [managing, setManaging] = useState<Teacher | null>(null)

  const columns: DataColumn<Teacher>[] = [
    {
      id: 'name',
      header: t('auth.fields.name'),
      primary: true,
      value: (teacher) => teacher.name,
      cell: (teacher) => <span className="font-semibold">{teacher.name}</span>,
    },
    {
      id: 'account',
      header: t('accounts.teachers.account_title'),
      value: (teacher) => [teacher.username, teacher.email].filter(Boolean).join(' '),
      cell: (teacher) => (
        <span className="flex min-w-32 flex-col gap-0.5">
          {teacher.username && (
            <span className="font-mono text-sm wrap-anywhere">{teacher.username}</span>
          )}
          {teacher.email && (
            <span className="wrap-anywhere text-muted-foreground">
              {/* A narrow column breaks after the "@" first, not inside a word. */}
              {teacher.email.replace(/@.*$/, '@')}
              <wbr />
              {teacher.email.replace(/^[^@]*@/, '')}
            </span>
          )}
        </span>
      ),
    },
    {
      id: 'roles',
      header: t('school_roles.manage.column'),
      value: (teacher) =>
        teacher.addedRoles.map(({ role }) => t(`school_roles.roles.${role}`)).join(' '),
      filterValue: (teacher) => teacher.addedRoles.map(({ role }) => role),
      filter: {
        kind: 'multi',
        options: roleChoices.map(({ role }) => ({
          value: role,
          label: t(`school_roles.roles.${role}`),
        })),
      },
      sortable: false,
      cell: (teacher) => <RoleChips roles={teacher.addedRoles} />,
    },
    {
      id: 'joined',
      header: t('accounts.teachers.joined_title'),
      value: (teacher) => teacher.startedOn,
      searchable: false,
      filter: { kind: 'date' },
      cell: (teacher) => formatShortDate(teacher.startedOn),
    },
  ]

  return (
    <>
      <PageHeader title={t('accounts.teachers.title')} description={t('accounts.teachers.intro')} />

      <OnceShownResults issuedPassword={issuedPassword} whatsAppLink={whatsAppLink} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={t('accounts.teachers.invite_title')} className="self-start">
          <AccountCreation
            methods={creationMethods}
            base="/guru"
            emailHint={t('accounts.teachers.email_hint')}
          />
        </Section>

        <Section title={t('accounts.teachers.invitations_title')} className="min-w-0 self-start">
          <InvitationList invitations={invitations} base="/guru" />
        </Section>

        <Section
          className="min-w-0 lg:col-span-2"
          title={t('accounts.teachers.list_title')}
          description={
            teachers.some((teacher) => !teacher.canReset)
              ? t('accounts.teachers.reset_by_staff')
              : undefined
          }
          actions={
            <Button asChild variant="ghost" size="sm">
              <Link href={SCHOOL_ROLES_PATH} data-testid="roles-matrix-link">
                <Icon name="access" />
                {t('school_roles.manage.matrix_link')}
              </Link>
            </Button>
          }
        >
          <DataTable
            id="school_teachers"
            rows={teachers}
            columns={columns}
            getRowId={(teacher) => teacher.publicId}
            caption={t('accounts.teachers.list_title')}
            rowActions={(teacher) => (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={t(`school_roles.manage.${teacher.isSelf ? 'view' : 'action'}_for`, {
                    name: teacher.name,
                  })}
                  onClick={() => setManaging(teacher)}
                  data-testid="teacher-roles"
                >
                  <Icon name={teacher.isSelf ? 'eye' : 'access'} />
                  {t(`school_roles.manage.${teacher.isSelf ? 'view' : 'action'}`)}
                </Button>
                {teacher.canReset && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={t('accounts.reset.action_for', { name: teacher.name })}
                    onClick={() => setResetting(teacher)}
                    data-testid="teacher-reset"
                  >
                    <Icon name="key" />
                    {t('accounts.reset.action_short')}
                  </Button>
                )}
              </>
            )}
            empty={
              <EmptyState compact icon="teachers" description={t('accounts.teachers.empty')} />
            }
          />
        </Section>
      </div>

      <ResetPasswordDialog
        target={
          resetting
            ? {
                action: `/guru/${resetting.publicId}/atur-ulang-kata-sandi`,
                name: resetting.name,
              }
            : null
        }
        onClose={() => setResetting(null)}
        note={t('accounts.reset.principal_note')}
      />
      <ManageRolesDialog
        target={
          managing
            ? {
                action: `/guru/${managing.publicId}/peran`,
                name: managing.name,
                held: managing.addedRoles,
                readOnly: managing.isSelf,
              }
            : null
        }
        choices={roleChoices}
        onClose={() => setManaging(null)}
      />
    </>
  )
}
