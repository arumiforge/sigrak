import { Link, router } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { useT } from '~/lib/i18n'
import type { SchoolRole } from '~/lib/navigation'
import { cn } from '~/lib/utils'

/** "Siti Rahma" → "SR" for the account button. */
function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')).toUpperCase()
}

/**
 * The role switch in the header (laptop): the current role with a link
 * to Ganti peran. On phones it lives in the account menu.
 */
export function RoleSwitch({ role }: { role: SchoolRole }) {
  const t = useT()
  const roleLabel = t(`nav.roles.${role}`)
  return (
    <Link
      href="/ganti-peran"
      aria-label={t('nav.switch_role_label', { role: roleLabel })}
      className="hidden min-h-11 items-center gap-2 rounded-md border px-3 text-sm font-semibold text-foreground hover:border-primary hover:bg-accent hover:text-primary md:inline-flex"
      data-testid="role-switch"
    >
      <Icon name="switch" />
      <span className="max-w-44 truncate">{roleLabel}</span>
    </Link>
  )
}

/**
 * The account button: initials (and the name from 640 px), opening a
 * menu with the role, Ganti peran, Akun, Minta bantuan and Bantuan saya
 * (app only, `help`; R2-06) and Keluar. `accountHref` is null where
 * there is no account page (console, exam site). Unread replies show a
 * dot on the button and a count next to Bantuan saya (D-320).
 */
export function AccountMenu({
  name,
  role,
  accountHref,
  canSwitchRole,
  help,
}: {
  name: string
  role?: SchoolRole | null
  accountHref?: string | null
  canSwitchRole?: boolean
  /** Minta bantuan with the current page attached, and unread replies. */
  help?: { askHref: string; unread: number }
}) {
  const t = useT()

  return (
    // Not modal: a modal menu hides the rest of the page from screen
    // readers while the skip link stays focusable (axe aria-hidden-focus).
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t('nav.account_menu')}
        className={cn(
          'inline-flex min-h-11 min-w-11 items-center gap-2 rounded-md px-1.5 text-sm font-semibold text-foreground hover:bg-muted sm:pr-2.5',
          'data-[state=open]:bg-muted'
        )}
      >
        <span
          aria-hidden
          className="relative inline-flex size-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary"
        >
          {initials(name) || <Icon name="user" size={18} />}
          {help && help.unread > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-destructive ring-2 ring-card"
              data-testid="help-unread-dot"
            />
          )}
        </span>
        <span className="hidden max-w-40 truncate sm:inline" data-testid="viewer-name">
          {name}
        </span>
        <Icon name="chevron-down" size={16} className="hidden text-muted-foreground sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <span className="block truncate font-bold">{name}</span>
          {role && (
            <span className="block truncate text-xs text-muted-foreground">
              {t('nav.acting_as', { role: t(`nav.roles.${role}`).toLowerCase() })}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {canSwitchRole && (
          <DropdownMenuItem asChild>
            <Link href="/ganti-peran">
              <Icon name="switch" />
              {t('nav.switch_role')}
            </Link>
          </DropdownMenuItem>
        )}
        {accountHref && (
          <DropdownMenuItem asChild>
            <Link href={accountHref}>
              <Icon name="user" />
              {t('nav.account')}
            </Link>
          </DropdownMenuItem>
        )}
        {help && (
          <>
            <DropdownMenuItem asChild>
              <Link href={help.askHref} data-testid="ask-help">
                <Icon name="help" />
                {t('nav.request_help')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/bantuan-saya" data-testid="my-help">
                <Icon name="inbox" />
                <span className="flex-1">{t('nav.my_help')}</span>
                {help.unread > 0 && (
                  <span className="rounded-full bg-destructive-soft px-2 py-0.5 text-xs font-semibold text-destructive">
                    {t('nav.help_unread', { count: help.unread })}
                  </span>
                )}
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {(canSwitchRole || accountHref || help) && <DropdownMenuSeparator />}
        <DropdownMenuItem onSelect={() => router.post('/keluar')} data-testid="sign-out">
          <Icon name="logout" />
          {t('nav.sign_out')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
