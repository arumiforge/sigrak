import * as React from 'react'
import { Link } from '@inertiajs/react'
import { Slot } from 'radix-ui'
import { Icon } from '~/components/icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro breadcrumb (`radix`, D-494; studio variants
 * `components/breadcrumb/breadcrumb-NN.tsx`: icon on the first item,
 * custom separators, a collapsed middle in a menu) on the SIGRAK tokens,
 * for the sticky header (design system, Navigation). A `nav` named
 * "Lokasi halaman" with an ordered list; the current page is plain text
 * with `aria-current="page"`; the separators are hidden from screen
 * readers. `Breadcrumbs` builds it from a list and folds the middle into
 * a "…" menu when there are more than `maxItems`; on phones only the
 * last two show.
 */
function Breadcrumb({ ...props }: React.ComponentProps<'nav'>) {
  const t = useT()
  return <nav aria-label={t('common.components.breadcrumb')} data-slot="breadcrumb" {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<'ol'>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        'flex flex-wrap items-center gap-1 text-sm break-words text-muted-foreground sm:gap-1.5',
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn('inline-flex min-w-0 items-center gap-1.5', className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<'a'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        'inline-flex min-h-11 items-center gap-1.5 truncate rounded-sm font-medium transition-colors hover:text-foreground md:min-h-8',
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn('truncate font-semibold text-foreground', className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn('text-muted-foreground/80 [&>svg]:size-4', className)}
      {...props}
    >
      {children ?? <Icon name="chevron-right" size={16} />}
    </li>
  )
}

type Crumb = { label: string; href?: string; icon?: React.ComponentProps<typeof Icon>['name'] }

/** A breadcrumb from a list; the last item is the current page. */
function Breadcrumbs({
  items,
  maxItems = 4,
  className,
}: {
  items: readonly Crumb[]
  maxItems?: number
  className?: string
}) {
  const t = useT()
  const folded = items.length > maxItems ? items.slice(1, items.length - 2) : []
  const shown =
    folded.length > 0
      ? [items[0], null, ...items.slice(items.length - 2)]
      : ([...items] as (Crumb | null)[])

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList>
        {shown.map((item, index) => {
          const last = index === shown.length - 1
          // Phones show only the last two places.
          const phoneHidden = index < shown.length - 2 ? 'max-sm:hidden' : undefined
          return (
            <React.Fragment key={item ? `${item.label}-${index}` : 'folded'}>
              <BreadcrumbItem className={phoneHidden}>
                {item === null ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label={t('common.components.breadcrumb_more')}
                      className="inline-flex size-11 items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground md:size-8"
                    >
                      <Icon name="more" size={18} />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {folded.map((crumb) => (
                        <DropdownMenuItem key={crumb.label} asChild>
                          <Link href={crumb.href ?? '#'}>{crumb.label}</Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : last ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : !item.href ? (
                  <span className="truncate">{item.label}</span>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>
                      {item.icon && <Icon name={item.icon} size={16} />}
                      {item.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!last && <BreadcrumbSeparator className={phoneHidden} />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Breadcrumbs,
  type Crumb,
}
