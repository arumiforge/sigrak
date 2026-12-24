import { useEffect, useRef } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import { SCHOOL_PRINT_PATH, SCHOOL_SETTINGS_PATH } from '~/components/configuration/print_draft'
import { Icon, type IconName } from '~/components/icon'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { schoolApprovalBadge, schoolApprovalCountOf } from '~/lib/school_approvals'
import { cn } from '~/lib/utils'

/** The read-only role matrix, operator and principal (D-690). */
export const SCHOOL_ROLES_PATH = '/peran-sekolah'

export type SchoolSettingsTab = 'settings' | 'print' | 'roles' | 'approvals' | 'log'

/**
 * The tabs of Pengaturan sekolah (admin-panel.md §16, D-586):
 * Pengaturan, Kop dan tanda tangan, Peran sekolah (D-690), Persetujuan
 * (the principal) and Log pengaturan. Each tab is its own page and URL;
 * on a narrow phone the row scrolls sideways and brings the current tab
 * into view (D-593). Persetujuan carries the principal's waiting count,
 * with the unread role changes (D-691). Without the `templates` messages
 * (a route that does not load them) it shows nothing, and the page keeps
 * its own links.
 */
export function useSchoolSettingsTabs() {
  const { messages } = usePage().props
  return messages['templates.school_print.tabs.settings'] !== undefined
}

export function SchoolSettingsTabs({ active }: { active: SchoolSettingsTab }) {
  const t = useT()
  const props = usePage().props as Record<string, unknown> & { role?: string | null }
  const role = props.role
  const available = useSchoolSettingsTabs()
  const currentRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [active])
  if (!available) return null

  const waiting = schoolApprovalCountOf(props)
  const waitingText = schoolApprovalBadge(waiting)

  const tabs: {
    key: SchoolSettingsTab
    href: string
    label: string
    icon: IconName
    testId?: string
    badge?: { text: string; label: string }
  }[] = [
    {
      key: 'settings',
      href: SCHOOL_SETTINGS_PATH,
      label: t('templates.school_print.tabs.settings'),
      icon: 'settings',
    },
    {
      key: 'print',
      href: SCHOOL_PRINT_PATH,
      label: t('templates.school_print.tabs.print'),
      icon: 'printer',
      testId: 'print-tab',
    },
    {
      key: 'roles',
      href: SCHOOL_ROLES_PATH,
      label: t('nav.school_roles'),
      icon: 'access',
      testId: 'roles-tab',
    },
    ...(role === 'principal'
      ? [
          {
            key: 'approvals' as const,
            href: '/persetujuan',
            label: t('nav.approvals'),
            icon: 'done' as const,
            testId: 'approvals-link',
            badge: waitingText
              ? {
                  text: waitingText,
                  label: t('nav.school_approvals_waiting', { count: waiting }),
                }
              : undefined,
          },
        ]
      : []),
    {
      key: 'log',
      href: '/log-pengaturan',
      label: t('nav.setting_log'),
      icon: 'activity',
      testId: 'log-link',
    },
  ]

  return (
    <nav
      aria-label={t('templates.school_print.tabs.label')}
      className="-mx-4 mb-6 overflow-x-auto overscroll-x-contain border-b [scrollbar-width:none] sm:mx-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max min-w-full flex-nowrap gap-x-1 px-1 sm:-ml-3 sm:px-0">
        {tabs.map((tab) => {
          const current = tab.key === active
          return (
            <li key={tab.key} className="relative shrink-0">
              <Link
                ref={current ? currentRef : undefined}
                href={tab.href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-t-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-(--duration-fast)',
                  current ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
                data-testid={tab.testId ?? `tab-${tab.key}`}
              >
                <Icon name={tab.icon} size={16} />
                {tab.label}
                {tab.badge && (
                  <>
                    <span
                      aria-hidden
                      data-slot="tab-badge"
                      className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] leading-5 font-bold text-primary-foreground tabular-nums"
                    >
                      {tab.badge.text}
                    </span>
                    <span className="sr-only">, {tab.badge.label}</span>
                  </>
                )}
              </Link>
              {current && (
                <motion.span
                  layoutId="school-settings-tab"
                  transition={spring.snappy}
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary"
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
