import { Form } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import { formatDateTime } from '~/lib/format'
import { useT } from '~/lib/i18n'

type Props = {
  message: {
    id: number
    name: string
    role: string
    school: string | null
    email: string | null
    /** Shown in full here: `0812-3456-7890`. */
    whatsapp: string | null
    whatsappUrl: string | null
    topic: string
    message: string
    status: 'new' | 'answered'
    createdAt: string
    answeredAt: string | null
    answeredBy: string | null
  }
  retention: { answered: number; unanswered: number }
}

/**
 * Konsol /pesan-kontak/:id (UX-12c): one message from sigrak.com/kontak
 * with the full way back (mailto or wa.me), mark as answered or not,
 * and delete (confirmed, final).
 */
export default function ConsoleContactMessage({ message, retention }: Props) {
  const t = useT()
  const base = `/pesan-kontak/${message.id}`
  const answered = message.status === 'answered'

  return (
    <>
      <PageHeader
        title={t('marketing_tools.inbox.detail_title', { name: message.name })}
        back={{ href: '/pesan-kontak', label: t('marketing_tools.inbox.back') }}
        meta={
          <StatusChip tone={answered ? 'success' : 'warning'}>
            {t(`marketing_tools.inbox.statuses.${message.status}`)}
          </StatusChip>
        }
        actions={
          <ConfirmAction
            action={`${base}/hapus`}
            label={t('marketing_tools.inbox.delete')}
            variant="ghost"
            title={t('marketing_tools.inbox.delete_title')}
            description={t('marketing_tools.inbox.delete_body', { name: message.name })}
            confirmLabel={t('marketing_tools.inbox.delete_confirm')}
            preserveScroll={false}
            icon={<Icon name="delete" />}
          />
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Section title={t('marketing_tools.inbox.fields.message')}>
          <p className="text-sm text-muted-foreground">
            {t(`marketing_tools.contact.topics.${message.topic}`)}
            {' · '}
            {t('marketing_tools.inbox.received_on', { date: formatDateTime(message.createdAt) })}
          </p>
          <p className="mt-3 whitespace-pre-line break-words">{message.message}</p>
        </Section>

        <div className="space-y-4">
          <Section title={t('marketing_tools.inbox.fields.from')}>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-semibold">{t('marketing_tools.inbox.fields.role')}</dt>
                <dd>{t(`marketing_tools.contact.roles.${message.role}`)}</dd>
              </div>
              {message.school && (
                <div>
                  <dt className="font-semibold">{t('marketing_tools.inbox.fields.school')}</dt>
                  <dd className="break-words">{message.school}</dd>
                </div>
              )}
              {message.email && (
                <div>
                  <dt className="font-semibold">{t('marketing_tools.inbox.fields.email')}</dt>
                  <dd className="break-all">{message.email}</dd>
                </div>
              )}
              {message.whatsapp && (
                <div>
                  <dt className="font-semibold">{t('marketing_tools.inbox.fields.whatsapp')}</dt>
                  <dd className="tabular-nums">{message.whatsapp}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 flex flex-col gap-2">
              {message.email && (
                <Button asChild>
                  <a href={`mailto:${message.email}`}>
                    <Icon name="mail" />
                    {t('marketing_tools.inbox.reply_email')}
                  </a>
                </Button>
              )}
              {message.whatsappUrl && (
                <Button asChild>
                  <a href={message.whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <Icon name="call" />
                    {t('marketing_tools.inbox.reply_whatsapp')}
                  </a>
                </Button>
              )}
              <Form
                action={`${base}/${answered ? 'belum-dijawab' : 'dijawab'}`}
                method="post"
                className="contents"
              >
                {({ processing }) => (
                  <Button type="submit" variant="outline" disabled={processing}>
                    <Icon name={answered ? 'undo' : 'done'} />
                    {t(answered ? 'marketing_tools.inbox.reopen' : 'marketing_tools.inbox.mark')}
                  </Button>
                )}
              </Form>
            </div>
            {answered && message.answeredAt && (
              <p className="mt-3 text-sm text-muted-foreground">
                {message.answeredBy
                  ? t('marketing_tools.inbox.answered_by', {
                      name: message.answeredBy,
                      date: formatDateTime(message.answeredAt),
                    })
                  : t('marketing_tools.inbox.answered_on', {
                      date: formatDateTime(message.answeredAt),
                    })}
              </p>
            )}
          </Section>
          <p className="flex gap-2 text-sm text-pretty text-muted-foreground">
            <Icon name="info" size={18} className="mt-0.5 shrink-0" />
            {t('marketing_tools.inbox.retention', retention)}
          </p>
        </div>
      </div>
    </>
  )
}
