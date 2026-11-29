'use client'

// React Imports
import type { ReactNode } from 'react'

// Type Imports
import type {
  Contact,
  ContactLabel,
  ContactNavItem
} from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'
import {
  CONTACT_LABELS,
  CONTACT_LABEL_STYLES
} from '@/components/shadcn-studio/blocks/contact-application-01/contact-application-01'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

// Util Imports
import { cn } from '@/lib/utils'

const NAV_ITEMS: {
  id: ContactNavItem
  label: string
  icon: ReactNode
}[] = [
  {
    id: 'all',
    label: 'All Contacts',
    icon: (
      <IconPlaceholder
        lucide='CircleUserIcon'
        tabler='IconUserCircle'
        hugeicons='UserCircle02Icon'
        phosphor='UserCircleIcon'
        remixicon='RiAccountCircleLine'
        className='size-4 shrink-0 opacity-70'
      />
    )
  },
  {
    id: 'favourites',
    label: 'Favourites',
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
        className='size-4 shrink-0 opacity-70'
      />
    )
  },
  {
    id: 'spam',
    label: 'Spam',
    icon: (
      <IconPlaceholder
        lucide='ShieldAlertIcon'
        tabler='IconShieldExclamation'
        hugeicons='ShieldQuestionMarkIcon'
        phosphor='ShieldWarningIcon'
        remixicon='RiShieldKeyholeLine'
        className='size-4 shrink-0 opacity-70'
      />
    )
  },
  {
    id: 'blocked',
    label: 'Blocked',
    icon: (
      <IconPlaceholder
        lucide='BanIcon'
        tabler='IconBan'
        hugeicons='UnavailableIcon'
        phosphor='ProhibitIcon'
        remixicon='RiProhibitedLine'
        className='size-4 shrink-0 opacity-70'
      />
    )
  }
]

export type LeftPanelProps = {
  contacts: Contact[]
  activeNav: ContactNavItem
  activeLabel: ContactLabel | null
  navCounts: Record<ContactNavItem, number>
  labelCounts: Record<ContactLabel, number>
  onNavChange: (nav: ContactNavItem) => void
  onLabelChange: (label: ContactLabel) => void
  onNewContact: () => void
  onNavigate?: () => void
}

const LeftPanel = ({
  activeNav,
  activeLabel,
  navCounts,
  labelCounts,
  onNavChange,
  onLabelChange,
  onNewContact,
  onNavigate
}: LeftPanelProps) => {
  return (
    <div className='flex h-full min-h-0 flex-col gap-4 py-4'>
      <div className='flex shrink-0 flex-col gap-4 px-4'>
        <div className='flex items-center gap-2'>
          <IconPlaceholder
            lucide='UsersIcon'
            tabler='IconUsers'
            hugeicons='UserMultiple03Icon'
            phosphor='UsersIcon'
            remixicon='RiGroupLine'
            className='size-6'
          />
          <h1 className='text-xl font-semibold'>Contacts</h1>
        </div>
        <Button
          onClick={() => {
            onNewContact()
            onNavigate?.()
          }}
        >
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
          />
          New Contact
        </Button>
      </div>

      <ScrollArea className='min-h-0 flex-1 px-4'>
        <div className='flex flex-col gap-4'>
          <nav className='grid gap-1'>
            {NAV_ITEMS.map(navItem => {
              const isActive = activeNav === navItem.id && !activeLabel
              const count = navCounts[navItem.id]

              return (
                <Button
                  key={navItem.id}
                  variant='ghost'
                  className={cn(
                    'justify-start gap-2.5 px-3',
                    isActive
                      ? 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground font-semibold'
                      : 'text-foreground/80 hover:bg-muted/60'
                  )}
                  onClick={() => {
                    onNavChange(navItem.id)
                    onNavigate?.()
                  }}
                >
                  {navItem.icon}
                  {navItem.label}
                  <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{count}</span>
                </Button>
              )
            })}
          </nav>

          <Separator />

          <div className='flex flex-col gap-2'>
            <p className='text-muted-foreground text-[11px] font-medium uppercase'>Labels</p>
            <nav className='grid gap-1'>
              {CONTACT_LABELS.map(label => {
                const isActive = activeLabel === label
                const count = labelCounts[label]

                return (
                  <Button
                    key={label}
                    variant='ghost'
                    className={cn(
                      'justify-start gap-2.5 px-3 capitalize',
                      isActive
                        ? 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground font-semibold'
                        : 'text-foreground/80 hover:bg-muted/60'
                    )}
                    onClick={() => {
                      onLabelChange(label)
                      onNavigate?.()
                    }}
                  >
                    <span className={cn('size-2 shrink-0 rounded-full', CONTACT_LABEL_STYLES[label])} />
                    {label}
                    {count > 0 && <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{count}</span>}
                  </Button>
                )
              })}
            </nav>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

export default LeftPanel
