import { useState } from 'react'
import { Form, Link, router } from '@inertiajs/react'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { HelpStatusChip } from '~/components/help/help_status_chip'
import { ProblemStatusChip } from '~/components/problems/problem_status_chip'
import { ToProblemDialog } from '~/components/problems/to_problem_dialog'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { type ResourceAction, ResourceHeader } from '~/components/resource/resource_header'
import { ResourceTabPanels, type ResourceTabProps } from '~/components/resource/resource_panels'
import { useT } from '~/lib/i18n'
import { formatDateTime } from '~/lib/format'
import { cn } from '~/lib/utils'

type SummaryProps = {
  request: {
    id: number
    category: string
    status: string
    message: string
    pageUrl: string | null
    createdAt: string
    statusChangedAt: string
    senderRole: string | null
    senderName: string | null
    senderEmail: string | null
    school: {
      id: number
      name: string
      npsn: string | null
      regionName: string | null
      regionKind: string
    } | null
    assigneeName: string | null
    assignedToMe: boolean
  }
  notes: {
    id: number
    kind: 'reply' | 'note' | 'status'
    body: string | null
    status: string | null
    emailed: boolean
    at: string
    staffName: string | null
  }[]
  statuses: string[]
  supportSessionHours: number
  can: {
    manage: boolean
    openSchool: boolean
    viewSchool: boolean
    toProblem: boolean
    viewProblem: boolean
  }
  /** The Bank Masalah problem this request is linked to (R2-07). */
  problem: { id: number; number: string; title: string; status: string } | null
  openProblems: { id: number; number: string; title: string }[]
}

/** Ringkasan props may be left out on the other tabs; the header facts stay. */
type Props = Pick<SummaryProps, 'request'> &
  Partial<Omit<SummaryProps, 'request'>> &
  ResourceTabProps

/**
 * Konsol /bantuan/{id} (R2-06, D-320): the request, its timeline
 * (replies, status changes, internal notes) and, with
 * `help_requests.manage`, reply (with an optional status change and
 * mail), internal note, status buttons and "Ambil". Support can open
 * the school read-only from here (D-341), and Tim Lapangan can turn it
 * into a Bank Masalah problem ("Jadikan masalah", R2-07, D-477).
 */
export default function ConsoleHelpRequest(props: Props) {
  const { request, can, problem, openProblems, supportSessionHours } = props
  const t = useT()
  const base = `/bantuan/${request.id}`
  const [toProblem, setToProblem] = useState(false)
  const name = t('help.console.request_number', { number: request.id })
  const actions: ResourceAction[] = []
  if (can?.manage && !request.assignedToMe) {
    actions.push({
      id: 'assign',
      label: t('help.console.assign'),
      icon: 'user',
      onSelect: () => router.post(`${base}/ambil`, {}, { preserveScroll: true }),
      testId: 'assign',
    })
  }
  if (can?.toProblem && openProblems) {
    actions.push({
      id: 'to-problem',
      label: t('problems.to_problem.open'),
      icon: 'problem',
      onSelect: () => setToProblem(true),
      testId: 'to-problem',
    })
  }
  if (can?.openSchool && request.school && supportSessionHours !== undefined) {
    actions.push({
      id: 'support-session',
      label: t('nav.support_session.start'),
      icon: 'school-view',
      confirm: {
        action: `/sekolah/${request.school.id}/lihat`,
        title: `${t('nav.support_session.start')}: ${request.school.name}`,
        description: t('nav.support_session.start_hint', { hours: supportSessionHours }),
        confirmLabel: t('nav.support_session.start'),
        preserveScroll: false,
      },
      testId: 'support-session',
    })
  }

  return (
    <>
      <ResourceHeader
        name={name}
        eyebrow={t('console_resource.eyebrows.help_request')}
        icon="support"
        tone="category-3"
        back={{ href: '/bantuan', label: t('help.console.back') }}
        description={formatDateTime(request.createdAt)}
        actions={actions}
        status={
          <>
            <HelpStatusChip status={request.status} />
            <StatusChip>{t(`help.categories.${request.category}`)}</StatusChip>
            {request.assignedToMe ? (
              <StatusChip tone="primary">{t('help.console.assigned_to_me')}</StatusChip>
            ) : (
              <span className="text-sm text-muted-foreground">
                {t('help.console.assignee')}:{' '}
                {request.assigneeName ?? t('help.console.no_assignee')}
              </span>
            )}
          </>
        }
      >
        {problem && (
          <p
            className="mt-3 flex flex-wrap items-center gap-2 text-sm"
            data-testid="linked-problem"
          >
            <span className="text-muted-foreground">{t('problems.to_problem.linked')}</span>
            {can?.viewProblem ? (
              <Link
                href={`/bank-masalah/${problem.id}`}
                className="font-semibold break-words text-primary hover:underline"
              >
                {problem.number} · {problem.title}
              </Link>
            ) : (
              <span className="break-words">
                {problem.number} · {problem.title}
              </span>
            )}
            <ProblemStatusChip status={problem.status} />
          </p>
        )}
      </ResourceHeader>
      {can?.toProblem && openProblems && (
        <ToProblemDialog
          requestId={request.id}
          message={request.message}
          openProblems={openProblems}
          open={toProblem}
          onOpenChange={setToProblem}
        />
      )}
      <ResourceTabPanels
        props={props}
        record={name}
        summary={() =>
          props.notes && props.statuses && props.can ? (
            <HelpRequestSummary {...(props as SummaryProps)} />
          ) : null
        }
      />
    </>
  )
}

function HelpRequestSummary({ request, notes, statuses, can }: SummaryProps) {
  const t = useT()
  const base = `/bantuan/${request.id}`
  const nextStatus = request.status === 'new' ? 'in_progress' : request.status

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0 space-y-4">
        <Section title={t('help.console.message')}>
          <p className="break-words whitespace-pre-line">{request.message}</p>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
            <dt className="text-muted-foreground">{t('help.console.sender')}</dt>
            <dd className="min-w-0 break-words">
              {request.senderName ?? '–'}
              {request.senderRole &&
                ` · ${t('help.console.sender_role', { role: t(`nav.roles.${request.senderRole}`).toLowerCase() })}`}
              {request.senderEmail && (
                <span className="block break-all text-muted-foreground">{request.senderEmail}</span>
              )}
            </dd>
            <dt className="text-muted-foreground">{t('help.console.school')}</dt>
            <dd className="min-w-0 break-words">
              {request.school ? (
                <>
                  {can.viewSchool ? (
                    <Link
                      href={`/sekolah/${request.school.id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {request.school.name}
                    </Link>
                  ) : (
                    request.school.name
                  )}
                  {request.school.regionName && (
                    <span className="block text-muted-foreground">
                      {t(`regions.kinds.${request.school.regionKind}`, {
                        name: request.school.regionName,
                      })}
                    </span>
                  )}
                </>
              ) : (
                t('help.console.no_school')
              )}
            </dd>
            <dt className="text-muted-foreground">{t('help.console.page_url')}</dt>
            <dd className="min-w-0 break-all">
              {request.pageUrl ?? (
                <span className="text-muted-foreground">{t('help.console.no_page_url')}</span>
              )}
            </dd>
          </dl>
        </Section>

        <Section title={t('help.console.timeline')}>
          {notes.length === 0 ? (
            <p className="text-muted-foreground">{t('help.console.timeline_empty')}</p>
          ) : (
            <ol className="space-y-3">
              {notes.map((note) =>
                note.kind === 'status' ? (
                  <li
                    key={note.id}
                    className="flex flex-wrap gap-x-2 text-sm text-muted-foreground"
                  >
                    <Icon name="info" size={16} className="mt-0.5" />
                    <span>
                      {t('help.console.kind_status', {
                        status: t(`help.statuses.${note.status}`),
                      })}
                    </span>
                    <span>
                      · {note.staffName ?? '–'} · {formatDateTime(note.at)}
                    </span>
                  </li>
                ) : (
                  <li
                    key={note.id}
                    className={cn(
                      'rounded-md border p-3',
                      note.kind === 'note' ? 'border-warning/35 bg-warning-soft' : 'bg-accent/40'
                    )}
                    data-testid={`note-${note.kind}`}
                  >
                    <p className="flex flex-wrap items-center gap-x-2 text-sm">
                      <span className="font-semibold">
                        {note.kind === 'note'
                          ? t('help.console.kind_note')
                          : t('help.console.kind_reply')}
                      </span>
                      <span className="text-muted-foreground">
                        {note.staffName ?? '–'} · {formatDateTime(note.at)}
                      </span>
                      {note.emailed && (
                        <span className="text-muted-foreground">· {t('help.console.emailed')}</span>
                      )}
                    </p>
                    <p className="mt-1 break-words whitespace-pre-line">{note.body}</p>
                  </li>
                )
              )}
            </ol>
          )}
        </Section>
      </div>

      <div className="min-w-0 space-y-4">
        {!can.manage && (
          <p className="rounded-md border bg-card p-4 text-sm text-muted-foreground">
            {t('help.console.read_only')}
          </p>
        )}

        {can.manage && (
          <Section title={t('help.console.reply_title')} description={t('help.console.reply_hint')}>
            <Form
              action={`${base}/balas`}
              method="post"
              resetOnSuccess
              options={{ preserveScroll: true }}
              className="space-y-3"
            >
              {({ errors, processing }) => (
                <>
                  <FormField label={t('help.console.reply_body')} error={errors.body}>
                    {(field) => (
                      <textarea
                        {...field}
                        name="body"
                        required
                        maxLength={4000}
                        rows={5}
                        className={cn(controlClass, 'py-2.5')}
                      />
                    )}
                  </FormField>
                  <FormField label={t('help.console.reply_status')} error={errors.status}>
                    {(field) => (
                      <select
                        {...field}
                        name="status"
                        defaultValue={nextStatus}
                        className={controlClass}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {t(`help.statuses.${status}`)}
                          </option>
                        ))}
                      </select>
                    )}
                  </FormField>
                  <label className="flex min-h-11 items-center gap-3 text-sm">
                    <input type="checkbox" name="email" value="1" className="size-5" />
                    {t('help.console.reply_email')}
                  </label>
                  <Button type="submit" disabled={processing}>
                    {t('help.console.reply_submit')}
                  </Button>
                </>
              )}
            </Form>
          </Section>
        )}

        {can.manage && (
          <Section
            title={t('help.console.status_title')}
            description={t('help.console.status_hint')}
          >
            <div className="flex flex-wrap gap-2">
              {statuses
                .filter((status) => status !== request.status)
                .map((status) => (
                  <Button
                    key={status}
                    variant="outline"
                    onClick={() =>
                      router.post(`${base}/status`, { status }, { preserveScroll: true })
                    }
                  >
                    {t('help.console.set_status', { status: t(`help.statuses.${status}`) })}
                  </Button>
                ))}
            </div>
          </Section>
        )}

        {can.manage && (
          <Section title={t('help.console.note_title')} description={t('help.console.note_hint')}>
            <Form
              action={`${base}/catatan`}
              method="post"
              resetOnSuccess
              options={{ preserveScroll: true }}
              className="space-y-3"
            >
              {({ errors, processing }) => (
                <>
                  <FormField label={t('help.console.note_body')} error={errors.body}>
                    {(field) => (
                      <textarea
                        {...field}
                        name="body"
                        required
                        maxLength={4000}
                        rows={3}
                        className={cn(controlClass, 'py-2.5')}
                      />
                    )}
                  </FormField>
                  <Button type="submit" variant="outline" disabled={processing}>
                    {t('help.console.note_submit')}
                  </Button>
                </>
              )}
            </Form>
          </Section>
        )}
      </div>
    </div>
  )
}
