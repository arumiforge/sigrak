import { useState } from 'react'
import { Form } from '@inertiajs/react'
import { toast } from 'sonner'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { QuotaLine, type QuotaUsage } from '~/components/early_access/quota_line'
import { RegionScopePicker } from '~/components/early_access/region_scope_picker'
import { useRegionLabel, type RegionOption } from '~/components/publishing/target_editor'
import { useT } from '~/lib/i18n'
import { formatShortDate } from '~/lib/format'

type Kind = 'school' | 'teacher'
type State = 'open' | 'accepted' | 'revoked' | 'expired'

type Props = {
  validDays: number
  quota: QuotaUsage
  /** Whether invitations may go over the quota (console setting, D-502). */
  bypassQuota: boolean
  /** Region-bound staff must limit a link to a region inside their scope. */
  regionRequired: boolean
  newLink: string | null
  invitations: {
    publicId: string
    kind: Kind
    note: string | null
    /** Masked (`0812-****-7890`), D-504. */
    whatsapp: string | null
    state: State
    region: RegionOption | null
    createdBy: string | null
    createdAt: string
    expiresAt: string
    acceptedAt: string | null
    revokedAt: string | null
    schoolId: number | null
  }[]
}

const STATE_TONE: Record<State, StatusTone> = {
  open: 'info',
  accepted: 'success',
  revoked: 'neutral',
  expired: 'neutral',
}

/**
 * Konsol /akses-awal/undangan (RS-32, D-498, D-502): make a special link
 * that skips the waiting list (shown once, to copy), limited to a
 * region or valid everywhere, and the list of links with their region
 * and state. While invitations may not bypass the quota, the form says
 * a full kind cannot be invited; otherwise it only warns.
 */
export default function ConsoleEarlyAccessInvitations({
  validDays,
  quota,
  bypassQuota,
  regionRequired,
  newLink,
  invitations,
}: Props) {
  const t = useT()
  const regionLabel = useRegionLabel()
  const [kind, setKind] = useState<Kind>('school')

  return (
    <>
      <PageHeader
        title={t('early_access.invitations.title')}
        description={t('early_access.invitations.intro', { days: validDays })}
        back={{ href: '/akses-awal', label: t('early_access.invitations.back') }}
      />

      {newLink && <NewLink url={newLink} />}

      <div className="grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Section title={t('early_access.invitations.form_title')}>
          <Form action="/akses-awal/undangan" method="post" className="space-y-4" data-page-create>
            {({ errors, processing }) => (
              <>
                <FormField label={t('early_access.invitations.kind')} error={errors.applicant_kind}>
                  {(field) => (
                    <select
                      {...field}
                      name="applicant_kind"
                      value={kind}
                      onChange={(event) => setKind(event.target.value as Kind)}
                      className={controlClass}
                    >
                      <option value="school">{t('early_access.console.kinds.school')}</option>
                      <option value="teacher">{t('early_access.console.kinds.teacher')}</option>
                    </select>
                  )}
                </FormField>
                <RegionScopePicker
                  searchUrl="/akses-awal/undangan/wilayah"
                  label={t('early_access.invitations.region')}
                  hint={
                    regionRequired
                      ? t('early_access.invitations.region_hint_scoped')
                      : t('early_access.invitations.region_hint_all')
                  }
                  allowAll={!regionRequired}
                  error={errors.region_id}
                />
                <TextField
                  label={t('early_access.invitations.whatsapp')}
                  name="whatsapp"
                  type="tel"
                  autoComplete="off"
                  inputMode="tel"
                  maxLength={30}
                  hint={t('early_access.invitations.whatsapp_hint')}
                  error={errors.whatsapp}
                />
                <TextField
                  label={t('early_access.invitations.note')}
                  name="note"
                  maxLength={300}
                  hint={t('early_access.invitations.note_hint')}
                  error={errors.note}
                />
                {quota[kind].full && (
                  <p
                    role="status"
                    className="rounded-lg border border-warning/35 bg-warning-soft p-3 text-sm"
                    data-testid="quota-warning"
                  >
                    {t(
                      `early_access.invitations.quota_${bypassQuota ? 'warning' : 'blocked'}_${kind}`,
                      {
                        used: quota[kind].used,
                        quota: quota[kind].quota,
                      }
                    )}
                  </p>
                )}
                <Button type="submit" disabled={processing}>
                  {t('early_access.invitations.submit')}
                </Button>
              </>
            )}
          </Form>
          <QuotaLine quota={quota} className="mt-4 flex-col border-t pt-4" />
        </Section>

        <Section title={t('early_access.invitations.list_title')}>
          {invitations.length === 0 ? (
            <EmptyState compact icon="mail" description={t('early_access.invitations.empty')} />
          ) : (
            <ul className="divide-y">
              {invitations.map((invitation) => (
                <li
                  key={invitation.publicId}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {t(`early_access.console.kinds.${invitation.kind}`)}
                      </span>
                      <StatusChip tone={STATE_TONE[invitation.state]}>
                        {t(`early_access.invitations.states.${invitation.state}`)}
                      </StatusChip>
                    </p>
                    <p className="text-sm" data-testid="invitation-region">
                      {invitation.region
                        ? t('early_access.invitations.valid_in', {
                            region: regionLabel(invitation.region),
                          })
                        : t('early_access.invitations.valid_everywhere')}
                    </p>
                    {invitation.note && <p className="break-words">{invitation.note}</p>}
                    {invitation.whatsapp && (
                      <p className="text-sm" data-testid="invitation-whatsapp">
                        {t('early_access.invitations.whatsapp_listed', {
                          number: invitation.whatsapp,
                        })}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {invitation.createdBy
                        ? t('early_access.invitations.made_by', {
                            name: invitation.createdBy,
                            date: formatShortDate(invitation.createdAt),
                          })
                        : t('early_access.invitations.made_on', {
                            date: formatShortDate(invitation.createdAt),
                          })}
                      {' · '}
                      {invitation.acceptedAt
                        ? t('early_access.invitations.accepted_on', {
                            date: formatShortDate(invitation.acceptedAt),
                          })
                        : t('early_access.invitations.expires', {
                            date: formatShortDate(invitation.expiresAt),
                          })}
                    </p>
                  </div>
                  {invitation.state === 'open' && (
                    <ConfirmAction
                      action={`/akses-awal/undangan/${invitation.publicId}/cabut`}
                      label={t('early_access.invitations.revoke')}
                      variant="ghost"
                      size="sm"
                      title={t('early_access.invitations.revoke_title')}
                      description={t('early_access.invitations.revoke_body')}
                      confirmLabel={t('early_access.invitations.revoke_confirm')}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  )
}

/** The new link, shown once: only its hash is stored. */
function NewLink({ url }: { url: string }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  return (
    <div
      role="status"
      className="mb-6 rounded-xl border border-success/30 bg-success-soft p-4"
      data-testid="new-link"
    >
      <p className="font-semibold">{t('early_access.invitations.new_link_title')}</p>
      <p className="mt-1 text-sm">{t('early_access.invitations.new_link_body')}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code
          aria-label={t('early_access.invitations.new_link_label')}
          className="min-w-0 flex-1 rounded-md border bg-card px-3 py-2 font-mono text-sm break-all select-all"
        >
          {url}
        </code>
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url)
              setCopied(true)
              toast.success(t('early_access.invitations.copied'))
            } catch {
              setCopied(false)
            }
          }}
        >
          {copied && <Icon name="check" size={16} />}
          {t('early_access.invitations.copy')}
        </Button>
      </div>
    </div>
  )
}
