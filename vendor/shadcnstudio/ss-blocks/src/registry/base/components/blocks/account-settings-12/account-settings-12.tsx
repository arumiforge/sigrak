'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

import General from '@/components/shadcn-studio/blocks/account-settings-12/content/general'
import Notifications from '@/components/shadcn-studio/blocks/account-settings-12/content/notifications'
import OfficeHours from '@/components/shadcn-studio/blocks/account-settings-12/content/office-hours'
import Preset from '@/components/shadcn-studio/blocks/account-settings-12/content/preset'
import Security from '@/components/shadcn-studio/blocks/account-settings-12/content/security'

type SectionId = 'general' | 'office-hours' | 'security' | 'preset' | 'notifications'

type NavItem = { id: SectionId; label: string; description: string; icon: ReactNode }

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      {
        id: 'general',
        label: 'General',
        description: 'Workspace name, customer-facing name and time zone.',
        icon: (
          <IconPlaceholder
            lucide='SettingsIcon'
            tabler='IconSettings'
            hugeicons='SettingsIcon'
            phosphor='GearIcon'
            remixicon='RiSettings3Line'
            className='size-4'
          />
        )
      },
      {
        id: 'office-hours',
        label: 'Office hours',
        description: 'Set your team’s availability and reply-time expectations.',
        icon: (
          <IconPlaceholder
            lucide='ClockIcon'
            tabler='IconClock'
            hugeicons='Clock01Icon'
            phosphor='ClockIcon'
            remixicon='RiTimeLine'
            className='size-4'
          />
        )
      },
      {
        id: 'security',
        label: 'Security',
        description: 'Protect your workspace, data, and customers.',
        icon: (
          <IconPlaceholder
            lucide='ShieldCheckIcon'
            tabler='IconShieldCheck'
            hugeicons='ShieldEnergyIcon'
            phosphor='ShieldCheckIcon'
            remixicon='RiShieldCheckLine'
            className='size-4'
          />
        )
      }
    ]
  },
  {
    title: 'Channels',
    items: [
      {
        id: 'preset',
        label: 'Preset',
        description: 'Customise the chat widget customers see on your site.',
        icon: (
          <IconPlaceholder
            lucide='MessageCircleMoreIcon'
            tabler='IconMessageDots'
            hugeicons='BubbleChatIcon'
            phosphor='ChatCircleDotsIcon'
            remixicon='RiMessage2Line'
            className='size-4'
          />
        )
      }
    ]
  },
  {
    title: 'Personal',
    items: [
      {
        id: 'notifications',
        label: 'Notifications',
        description: 'Choose what you get notified about, and where.',
        icon: (
          <IconPlaceholder
            lucide='BellIcon'
            tabler='IconBell'
            hugeicons='Notification03Icon'
            phosphor='BellIcon'
            remixicon='RiNotification3Line'
            className='size-4'
          />
        )
      }
    ]
  }
]

const allItems = navGroups.flatMap(group => group.items)

const AccountSettings = () => {
  const [activeSection, setActiveSection] = useState<SectionId>('general')

  const activeItem = allItems.find(item => item.id === activeSection)

  return (
    <section className='py-3'>
      <div className='bg-background mx-auto max-w-7xl overflow-hidden rounded-xl border'>
        <div className='flex items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-6'>
          <h1 className='text-lg font-semibold'>Settings</h1>
        </div>

        <div className='flex flex-col lg:flex-row'>
          <nav className='hidden w-60 shrink-0 flex-col gap-5 border-r p-3 lg:flex'>
            {navGroups.map(group => (
              <div key={group.title} className='flex flex-col gap-1'>
                <p className='text-muted-foreground px-3 pb-1 text-xs font-medium tracking-wide uppercase'>
                  {group.title}
                </p>
                {group.items.map(item => {
                  const isActive = activeSection === item.id

                  return (
                    <button
                      key={item.id}
                      type='button'
                      onClick={() => setActiveSection(item.id)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                        isActive
                          ? 'bg-primary/15 text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>

          <div className='border-b p-3 lg:hidden'>
            <Select value={activeSection} onValueChange={value => value && setActiveSection(value as SectionId)}>
              <SelectTrigger className='w-full'>
                <SelectValue>
                  {(value: SectionId) => {
                    const item = allItems.find(navItem => navItem.id === value)

                    return (
                      item && (
                        <span className='inline-flex items-center gap-2.5'>
                          {item.icon}
                          {item.label}
                        </span>
                      )
                    )
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className='w-(--anchor-width) p-1'>
                {navGroups.map(group => (
                  <SelectGroup key={group.title}>
                    <SelectLabel>{group.title}</SelectLabel>
                    {group.items.map(item => (
                      <SelectItem key={item.id} value={item.id}>
                        <span className='inline-flex items-center gap-2.5'>
                          {item.icon}
                          {item.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='min-w-0 flex-1'>
            <div className='border-b px-4 py-3.5 sm:px-6'>
              <h2 className='text-base font-semibold'>{activeItem?.label}</h2>
              {activeItem?.description && <p className='text-muted-foreground text-xs'>{activeItem.description}</p>}
            </div>

            <div className='p-4 sm:p-6'>
              {activeSection === 'general' && <General />}
              {activeSection === 'office-hours' && <OfficeHours />}
              {activeSection === 'security' && <Security />}
              {activeSection === 'preset' && <Preset />}
              {activeSection === 'notifications' && <Notifications />}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountSettings
