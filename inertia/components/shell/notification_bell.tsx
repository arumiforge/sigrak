import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { motion } from 'motion/react'
import { Icon, type IconName } from '~/components/icon'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import { ResponsivePopover } from '~/components/ui/popover'
import { Skeleton } from '~/components/ui/skeleton'
import { formatDate } from '~/lib/dates'
import { formatNumber, toJakartaDate } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

/** The notification summary on app. (`GET /notifikasi/ringkasan`, UX-03). */
export const NOTIFICATION_SUMMARY_URL = '/notifikasi/ringkasan'

export type NotificationItem = {
  id: string | number
  title: string
  /** ISO date-time (or a plain "YYYY-MM-DD"). */
  date: string
  href: string
  /** Items in the summary are unread unless the server says otherwise. */
  unread?: boolean
}

export type NotificationGroup = { unread: number; items: NotificationItem[] }

export type NotificationSummary = { kabar: NotificationGroup; help: NotificationGroup }

type Translate = ReturnType<typeof useT>

type LoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: NotificationSummary }

/** The badge text: the number in Indonesian format, capped at "99+". */
export function badgeText(count: number) {
  return count > 99 ? '99+' : formatNumber(count)
}

const PLAIN_DATE = /^\d{4}-\d{2}-\d{2}$/
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * "Baru saja", "5 menit lalu", "2 jam lalu" within a day, after that the
 * date in WIB ("25 November 2026").
 */
export function notificationDate(iso: string, t: Translate, now = Date.now()) {
  if (PLAIN_DATE.test(iso)) return formatDate(iso)
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ''
  const elapsed = now - time
  if (elapsed >= 0 && elapsed < MINUTE) return t('nav.notifications.just_now')
  if (elapsed >= 0 && elapsed < HOUR) {
    return t('nav.notifications.minutes_ago', { count: formatNumber(Math.floor(elapsed / MINUTE)) })
  }
  if (elapsed >= 0 && elapsed < DAY) {
    return t('nav.notifications.hours_ago', { count: formatNumber(Math.floor(elapsed / HOUR)) })
  }
  return formatDate(toJakartaDate(iso))
}

const isPanelPath = (path: string) =>
  ['/kabar', '/bantuan-saya'].some((base) => path === base || path.startsWith(`${base}/`))

/**
 * The one bell in the app. header (D-505): the number of unread Kabar
 * plus help requests with unread replies. Opening it loads the summary
 * afresh and lists both groups; a popover on laptops, a bottom sheet on
 * phones. The number is in the accessible name, never colour alone.
 */
export function NotificationBell({
  kabarUnread,
  helpUnread,
  activePath,
}: {
  kabarUnread: number
  helpUnread: number
  activePath: string
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<LoadState>({ status: 'idle' })
  const request = useRef<AbortController | null>(null)

  const total = Math.max(0, kabarUnread) + Math.max(0, helpUnread)
  const label =
    total > 0
      ? t('nav.notifications.label_unread', { count: formatNumber(total) })
      : t('nav.notifications.label')

  const load = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setState({ status: 'loading' })
    try {
      const response = await fetch(NOTIFICATION_SUMMARY_URL, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = (await response.json()) as NotificationSummary
      if (!controller.signal.aborted) setState({ status: 'ready', data })
    } catch {
      if (!controller.signal.aborted) setState({ status: 'error' })
    }
  }, [])

  // Refetch each time the panel opens; stop a pending request when it closes.
  const changeOpen = (next: boolean) => {
    setOpen(next)
    if (next) {
      void load()
    } else {
      request.current?.abort()
    }
  }

  useEffect(() => () => request.current?.abort(), [])

  // A visit (e.g. following a link in the panel) closes it.
  const [shownPath, setShownPath] = useState(activePath)
  if (shownPath !== activePath) {
    setShownPath(activePath)
    setOpen(false)
  }

  const close = () => changeOpen(false)

  const trigger = (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-testid="kabar-bell"
      className={cn(
        'relative inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        (open || isPanelPath(activePath)) && 'bg-accent text-primary'
      )}
    >
      <Icon name="notification" size={22} active={open} />
      {total > 0 && (
        <span
          aria-hidden
          className="absolute top-1 right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] leading-5 font-bold text-destructive-foreground"
        >
          {badgeText(total)}
        </span>
      )}
    </button>
  )

  return (
    <ResponsivePopover
      trigger={trigger}
      title={t('nav.notifications.label')}
      open={open}
      onOpenChange={changeOpen}
      align="end"
      className="glass-strong w-[22.5rem] p-0"
    >
      <div data-testid="notification-panel" className="flex flex-col">
        <p className="hidden px-4 pt-4 font-bold sm:block">{t('nav.notifications.label')}</p>
        <div className="max-h-[min(65vh,30rem)] overflow-y-auto px-4 py-3">
          {state.status === 'ready' ? (
            <SummaryList data={state.data} t={t} onNavigate={close} />
          ) : state.status === 'error' ? (
            <div role="alert" className="flex flex-col items-start gap-3 py-2">
              <p className="flex items-start gap-2 text-sm">
                <Icon name="error" size={18} className="mt-0.5 shrink-0 text-destructive" />
                <span>{t('nav.notifications.error_body')}</span>
              </p>
              <Button variant="outline" size="sm" onClick={() => void load()}>
                {t('nav.notifications.retry')}
              </Button>
            </div>
          ) : (
            <SummarySkeleton t={t} />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:pb-2">
          <FooterLink href="/kabar" onNavigate={close}>
            {t('nav.notifications.see_all_kabar')}
          </FooterLink>
          <FooterLink href="/bantuan-saya" onNavigate={close}>
            {t('nav.notifications.my_help')}
          </FooterLink>
        </div>
      </div>
    </ResponsivePopover>
  )
}

function FooterLink({
  href,
  onNavigate,
  children,
}: {
  href: string
  onNavigate: () => void
  children: ReactNode
}) {
  return (
    <Link
      href={href}
      prefetch
      onClick={onNavigate}
      className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline md:min-h-9"
    >
      {children}
    </Link>
  )
}

function SummaryList({
  data,
  t,
  onNavigate,
}: {
  data: NotificationSummary
  t: Translate
  onNavigate: () => void
}) {
  const reduced = useReducedMotionPreference()
  const kabar = data.kabar?.items ?? []
  const help = data.help?.items ?? []

  if (kabar.length === 0 && help.length === 0) {
    return (
      <motion.div
        initial={reduced ? 'visible' : 'hidden'}
        animate="visible"
        variants={variants.fadeUp}
        className="flex flex-col items-center gap-2 py-6 text-center"
      >
        <IconBox icon="notification" tone="primary" size="lg" shape="circle" />
        <p className="font-semibold">{t('nav.notifications.empty_title')}</p>
        <p className="text-sm text-muted-foreground">{t('nav.notifications.empty_body')}</p>
      </motion.div>
    )
  }

  const groups: {
    key: string
    heading: string
    icon: IconName
    unread: number
    items: NotificationItem[]
  }[] = [
    {
      key: 'kabar',
      heading: t('nav.notifications.kabar'),
      icon: 'news',
      unread: data.kabar?.unread ?? kabar.length,
      items: kabar,
    },
    {
      key: 'help',
      heading: t('nav.notifications.help_replies'),
      icon: 'support',
      unread: data.help?.unread ?? help.length,
      items: help,
    },
  ]

  let index = 0
  return (
    <motion.div
      initial={reduced ? 'visible' : 'hidden'}
      animate="visible"
      variants={variants.list}
      className="flex flex-col gap-4"
    >
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <section key={group.key} aria-labelledby={`notification-group-${group.key}`}>
            <div className="flex items-baseline justify-between gap-2">
              <Eyebrow>
                <span id={`notification-group-${group.key}`}>{group.heading}</span>
              </Eyebrow>
              {group.unread > 0 && (
                <span className="text-xs text-muted-foreground">
                  {t('nav.notifications.group_unread', { count: formatNumber(group.unread) })}
                </span>
              )}
            </div>
            <ul className="-mx-2 flex flex-col">
              {group.items.map((item) => {
                const position = index++
                const unread = item.unread ?? true
                return (
                  <motion.li key={item.id} custom={position} variants={variants.listItem}>
                    <Link
                      href={item.href}
                      prefetch
                      onClick={onNavigate}
                      className="flex min-h-11 items-start gap-3 rounded-lg p-2 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <IconBox icon={group.icon} tone="primary" size="sm" />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span
                          className={cn(
                            'line-clamp-2 text-sm leading-snug',
                            unread ? 'font-semibold' : 'font-normal'
                          )}
                        >
                          {item.title}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                          <time dateTime={item.date}>{notificationDate(item.date, t)}</time>
                          {unread && (
                            <span className="inline-flex items-center gap-1 font-semibold text-primary">
                              <span aria-hidden className="size-2 rounded-full bg-primary" />
                              {t('nav.notifications.unread')}
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>
                  </motion.li>
                )
              })}
            </ul>
          </section>
        ))}
    </motion.div>
  )
}

/** The final shape while loading: two groups of two rows. */
function SummarySkeleton({ t }: { t: Translate }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">{t('common.status.loading')}</span>
      {[0, 1].map((group) => (
        <div key={group} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-24" />
          {[0, 1].map((row) => (
            <div key={row} className="flex items-start gap-3 py-1">
              <Skeleton className="size-8 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
