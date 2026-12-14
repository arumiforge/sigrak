import { Link, router } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { Avatar, AvatarFallback, initials } from '~/components/ui/avatar'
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
 * count next to Bantuan saya (D-320); the header bell carries them too
 * (D-505), so the button itself has no dot.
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
  /**
   * Minta bantuan with the current page attached (null while the help
   * request switch is off, RS-74; Bantuan saya stays), and unread replies.
   */
  help?: { askHref: string | null; unread: number }
}) {
  const t = useT()

  return (
    // Not modal: a modal menu hides the rest of the page from screen
    // readers while the skip link stays focusable (axe aria-hidden-focus).
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t('nav.account_menu')}
        className={cn(
          'inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg px-1.5 text-sm font-semibold text-foreground hover:bg-muted sm:pr-2.5',
          'data-[state=open]:bg-muted'
        )}
      >
        <span aria-hidden className="relative inline-flex">
          <Avatar size="sm" className="rounded-full">
            <AvatarFallback className="rounded-full bg-gradient-brand font-bold text-primary-foreground">
              {initials(name) || <Icon name="user" size={18} />}
            </AvatarFallback>
          </Avatar>
        </span>
        <span className="hidden max-w-40 truncate sm:inline" data-testid="viewer-name">
          {name}
        </span>
        <Icon name="chevron-down" size={16} className="hidden text-muted-foreground sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center gap-3">
          <Avatar size="md" className="rounded-full" aria-hidden>
            <AvatarFallback className="rounded-full bg-gradient-brand font-bold text-primary-foreground">
              {initials(name) || <Icon name="user" size={20} />}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0">
            <span className="block truncate font-bold">{name}</span>
            {role && (
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {t('nav.acting_as', { role: t(`nav.roles.${role}`).toLowerCase() })}
              </span>
            )}
          </span>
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
            {help.askHref && (
              <DropdownMenuItem asChild>
                <Link href={help.askHref} data-testid="ask-help">
                  <Icon name="help" />
                  {t('nav.request_help')}
                </Link>
              </DropdownMenuItem>
            )}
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
