'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import ConnectedAccounts from '@/components/shadcn-studio/blocks/account-settings-09/content/connected-accounts'
import General from '@/components/shadcn-studio/blocks/account-settings-09/content/general'
import Notifications from '@/components/shadcn-studio/blocks/account-settings-09/content/notifications'
import PrivacyData from '@/components/shadcn-studio/blocks/account-settings-09/content/privacy-data'
import Profile from '@/components/shadcn-studio/blocks/account-settings-09/content/profile'
import Security from '@/components/shadcn-studio/blocks/account-settings-09/content/security'

type SectionId = 'general' | 'profile' | 'security' | 'notifications' | 'connected-accounts' | 'privacy-data'

const navItems: { id: SectionId; label: string; icon: ReactNode }[] = [
  {
    id: 'general',
    label: 'General',
    icon: (
      <IconPlaceholder
        lucide='SettingsIcon'
        tabler='IconSettings'
        hugeicons='Settings02Icon'
        phosphor='GearIcon'
        remixicon='RiSettings3Line'
        className='size-4'
      />
    )
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-4'
      />
    )
  },
  {
    id: 'security',
    label: 'Security',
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
  },
  {
    id: 'notifications',
    label: 'Notifications',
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
  },
  {
    id: 'connected-accounts',
    label: 'Connected Accounts',
    icon: (
      <IconPlaceholder
        lucide='PlugIcon'
        tabler='IconPlug'
        hugeicons='Plug01Icon'
        phosphor='PlugIcon'
        remixicon='RiPlug3Line'
        className='size-4'
      />
    )
  },
  {
    id: 'privacy-data',
    label: 'Privacy & Data',
    icon: (
      <IconPlaceholder
        lucide='LockKeyholeIcon'
        tabler='IconLock'
        hugeicons='SquareLock02Icon'
        phosphor='LockKeyIcon'
        remixicon='RiLockLine'
        className='size-4'
      />
    )
  }
]

const AccountSettings = () => {
  const [activeSection, setActiveSection] = useState<SectionId>('general')

  return (
    <section className='py-3'>
      <div className='bg-background mx-auto max-w-7xl overflow-hidden rounded-xl border'>
        <div className='flex items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-6'>
          <h1 className='text-lg font-semibold'>Settings</h1>
        </div>

        <div className='flex flex-col lg:flex-row'>
          <nav className='hidden w-64 shrink-0 flex-col gap-0.5 border-r p-3 lg:flex'>
            {navItems.map(item => {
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
          </nav>

          <div className='border-b p-3 lg:hidden'>
            <Select value={activeSection} onValueChange={value => value && setActiveSection(value as SectionId)}>
              <SelectTrigger className='w-full'>
                <SelectValue>
                  {(value: SectionId) => {
                    const item = navItems.find(navItem => navItem.id === value)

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
                {navItems.map(item => (
                  <SelectItem key={item.id} value={item.id}>
                    <span className='inline-flex items-center gap-2.5'>
                      {item.icon}
                      {item.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='min-w-0 flex-1 p-4 sm:p-6'>
            {activeSection === 'general' && <General />}
            {activeSection === 'profile' && <Profile />}
            {activeSection === 'security' && <Security />}
            {activeSection === 'notifications' && <Notifications />}
            {activeSection === 'connected-accounts' && <ConnectedAccounts />}
            {activeSection === 'privacy-data' && <PrivacyData />}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountSettings
