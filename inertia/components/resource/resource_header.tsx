import { useState, type ReactNode } from 'react'
import { Head, Link, router, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import type { IconBoxTone } from '~/components/patterns/icon_box_tones'
import { useRegisterPageTitle } from '~/components/shell/shell_state'
import { Button } from '~/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '~/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { canPickContext, consoleContextOf, showsSameEverywhere } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { useIsDesktop } from '~/lib/media'
import { markBackVisit } from '~/lib/page_transitions'

/**
 * One action of a resource page. It either links (`href`), runs
 * (`onSelect`), asks first and posts (`confirm`, tier 4), or opens the
 * page's own dialog (`onSelect` setting the page's state, with the
 * dialog rendered by the page outside any menu so it stays open).
 */
export type ResourceAction = {
  id: string
  label: string
  icon?: IconName
  href?: string
  onSelect?: () => void
  confirm?: {
    action: string
    title: string
    description?: ReactNode
    confirmLabel: string
    destructive?: boolean
    preserveScroll?: boolean
  }
  testId?: string
}

/** Buttons shown in the header on laptops; the rest go into "Lainnya" (admin-panel.md §6). */
export const MAX_HEADER_ACTIONS = 2

/**
 * The header of a resource detail page (admin-panel.md §6, D-565,
 * D-589): back link, icon box, eyebrow (the resource type), the name,
 * the status chip and source badge, a short line of facts, and the main
 * actions top right: at most two buttons plus a "Lainnya" menu. On
 * phones the header stacks and every action sits in one "Tindakan"
 * bottom sheet within thumb reach. The name is the tab title and the
 * record in the breadcrumb (see ResourceTabs for the tab).
 */
export function ResourceHeader({
  name,
  eyebrow,
  icon,
  tone = 'primary',
  status,
  source,
  description,
  back,
  actions = [],
  titleTransitionName,
  children,
}: {
  name: string
  eyebrow: string
  icon: IconName
  tone?: IconBoxTone
  /** A status chip ("Aktif", "Baru"). */
  status?: ReactNode
  /** A source badge ("Ikut Kabupaten Kudus"). */
  source?: ReactNode
  description?: ReactNode
  back: { href: string; label: string }
  actions?: ResourceAction[]
  /** `view-transition-name` of the name, the same as on the list row. */
  titleTransitionName?: string
  /** Extra lines under the facts (notes for one role, links). */
  children?: ReactNode
}) {
  useRegisterPageTitle(name)
  const t = useT()
  const page = usePage()
  const desktop = useIsDesktop()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirming, setConfirming] = useState<ResourceAction | null>(null)
  const [processing, setProcessing] = useState(false)
  const sameEverywhere =
    canPickContext(consoleContextOf(page.props as Record<string, unknown>)) &&
    showsSameEverywhere(page.component)

  const run = (action: ResourceAction) => {
    setSheetOpen(false)
    if (action.confirm) setConfirming(action)
    else if (action.href) router.visit(action.href)
    else action.onSelect?.()
  }

  const inline = actions.slice(0, MAX_HEADER_ACTIONS)
  const more = actions.slice(MAX_HEADER_ACTIONS)

  return (
    <header className="mb-5 sm:mb-6" data-testid="resource-header">
      <Head title={name} />
      <Link
        href={back.href}
        prefetch
        onClick={markBackVisit}
        className="-ml-1 mb-2 inline-flex min-h-11 items-center gap-1 rounded-md pr-2 pl-1 text-sm font-semibold text-primary hover:underline"
      >
        <Icon name="chevron-left" size={18} />
        {back.label}
      </Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <IconBox icon={icon} tone={tone} size="lg" className="mt-0.5" />
          <div className="min-w-0">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1
              className="text-2xl font-bold tracking-tight break-words sm:text-3xl"
              style={titleTransitionName ? { viewTransitionName: titleTransitionName } : undefined}
            >
              {name}
            </h1>
            {(status || source || sameEverywhere) && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {status}
                {source}
                {sameEverywhere && (
                  <span
                    data-testid="same-every-context"
                    className="inline-flex min-h-7 items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
                  >
                    <Icon name="globe" size={14} />
                    {t('nav.context.same_everywhere')}
                  </span>
                )}
              </div>
            )}
            {description && (
              <p className="mt-2 max-w-3xl break-words text-muted-foreground">{description}</p>
            )}
            {children}
          </div>
        </div>

        {actions.length > 0 && (
          <>
            {/* Laptops: two buttons and "Lainnya"; phones: one "Tindakan" sheet. CSS picks, so the first paint never jumps. */}
            <div
              className="hidden shrink-0 flex-wrap items-center gap-2 sm:flex"
              data-testid="resource-actions"
            >
              {inline.map((action, index) => (
                <ActionButton
                  key={action.id}
                  action={action}
                  primary={index === 0}
                  onRun={() => run(action)}
                />
              ))}
              {more.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" data-testid="resource-more">
                      {t('console_resource.header.more')}
                      <Icon name="chevron-down" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {more.map((action) => (
                      <DropdownMenuItem
                        key={action.id}
                        onSelect={() => run(action)}
                        data-testid={action.testId}
                      >
                        {action.icon && <Icon name={action.icon} />}
                        {action.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
            <Button
              variant="outline"
              className="w-full sm:hidden"
              onClick={() => setSheetOpen(true)}
              data-testid="resource-actions-sheet"
            >
              <Icon name="more" />
              {t('console_resource.header.actions')}
            </Button>
            <Drawer open={sheetOpen && !desktop} onOpenChange={setSheetOpen}>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>{t('console_resource.header.actions')}</DrawerTitle>
                  <DrawerDescription>{name}</DrawerDescription>
                </DrawerHeader>
                <div className="grid gap-2 pb-2">
                  {actions.map((action) => (
                    <Button
                      key={action.id}
                      variant="outline"
                      className="h-auto min-h-12 w-full justify-start whitespace-normal"
                      onClick={() => run(action)}
                      data-testid={action.testId}
                    >
                      {action.icon && <Icon name={action.icon} />}
                      {action.label}
                    </Button>
                  ))}
                </div>
              </DrawerContent>
            </Drawer>
          </>
        )}
      </div>

      {confirming?.confirm && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && !processing && setConfirming(null)}
          title={confirming.confirm.title}
          description={confirming.confirm.description}
          confirmLabel={confirming.confirm.confirmLabel}
          destructive={confirming.confirm.destructive ?? false}
          processing={processing}
          onConfirm={() =>
            router.post(
              confirming.confirm!.action,
              {},
              {
                preserveScroll: confirming.confirm!.preserveScroll ?? true,
                onStart: () => setProcessing(true),
                onFinish: () => {
                  setProcessing(false)
                  setConfirming(null)
                },
              }
            )
          }
        />
      )}
    </header>
  )
}

function ActionButton({
  action,
  primary,
  onRun,
}: {
  action: ResourceAction
  primary: boolean
  onRun: () => void
}) {
  const content = (
    <>
      {action.icon && <Icon name={action.icon} />}
      {action.label}
    </>
  )
  const variant = primary ? 'default' : 'outline'
  if (action.href && !action.confirm) {
    return (
      <Button asChild variant={variant} data-testid={action.testId}>
        <Link href={action.href}>{content}</Link>
      </Button>
    )
  }
  return (
    <Button variant={variant} onClick={onRun} data-testid={action.testId}>
      {content}
    </Button>
  )
}
