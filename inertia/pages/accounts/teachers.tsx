import { useState } from 'react'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { AccountCreation } from '~/components/accounts/account_creation'
import { InvitationList, type OpenInvitation } from '~/components/accounts/invitation_list'
import { OnceShownResults } from '~/components/accounts/once_shown'
import { ResetPasswordDialog } from '~/components/accounts/reset_password_dialog'
import type { CreationMethod, OnceShownProps } from '~/components/accounts/types'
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
}

type Props = OnceShownProps & {
  creationMethods: CreationMethod[]
  teachers: Teacher[]
  invitations: OpenInvitation[]
}

/**
 * /guru (operator, D-182, D-688): make teacher accounts in the ways the
 * school allows (email invitation, WhatsApp link, username with an
 * initial password), see the open invitations (send again, a new
 * WhatsApp link, cancel) and the active teachers, and reset a teacher's
 * password. A new initial password or WhatsApp link shows once at the
 * top of the page.
 */
export default function Teachers({
  creationMethods,
  teachers,
  invitations,
  issuedPassword,
  whatsAppLink,
}: Props) {
  const t = useT()
  const [resetting, setResetting] = useState<Teacher | null>(null)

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
        <span className="flex flex-col gap-0.5">
          {teacher.username && (
            <span className="font-mono text-sm break-all">{teacher.username}</span>
          )}
          {teacher.email && (
            <span className="break-all text-muted-foreground">{teacher.email}</span>
          )}
        </span>
      ),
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
        >
          <DataTable
            id="school_teachers"
            rows={teachers}
            columns={columns}
            getRowId={(teacher) => teacher.publicId}
            caption={t('accounts.teachers.list_title')}
            rowActions={(teacher) =>
              teacher.canReset ? (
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
              ) : null
            }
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
      />
    </>
  )
}
