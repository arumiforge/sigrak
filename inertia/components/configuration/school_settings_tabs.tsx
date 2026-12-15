import { Link, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import { SCHOOL_PRINT_PATH, SCHOOL_SETTINGS_PATH } from '~/components/configuration/print_draft'
import { Icon, type IconName } from '~/components/icon'
import { useT } from '~/lib/i18n'
import { spring } from '~/lib/motion'
import { cn } from '~/lib/utils'

export type SchoolSettingsTab = 'settings' | 'print' | 'approvals' | 'log'

/**
 * The tabs of Pengaturan sekolah (admin-panel.md §16, D-586):
 * Pengaturan, Kop dan tanda tangan, Persetujuan (the principal) and Log
 * pengaturan. Each tab is its own page and URL; the row scrolls sideways
 * on a phone. Without the `templates` messages (a route that does not
 * load them) it shows nothing, and the page keeps its own links.
 */
export function useSchoolSettingsTabs() {
  const { messages } = usePage().props
  return messages['templates.school_print.tabs.settings'] !== undefined
}

export function SchoolSettingsTabs({ active }: { active: SchoolSettingsTab }) {
  const t = useT()
  const { role } = usePage().props as { role?: string | null }
  const available = useSchoolSettingsTabs()
  if (!available) return null

  const tabs: {
    key: SchoolSettingsTab
    href: string
    label: string
    icon: IconName
    testId?: string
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
    ...(role === 'principal'
      ? [
          {
            key: 'approvals' as const,
            href: '/persetujuan',
            label: t('nav.approvals'),
            icon: 'done' as const,
            testId: 'approvals-link',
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
      className="-mx-4 mb-6 overflow-x-auto border-b px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      <ul className="flex w-max gap-1 sm:w-auto">
        {tabs.map((tab) => {
          const current = tab.key === active
          return (
            <li key={tab.key} className="relative">
              <Link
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
