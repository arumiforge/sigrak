'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

import ApiKeys from '@/components/shadcn-studio/blocks/account-settings-13/content/api-keys'
import DataExport from '@/components/shadcn-studio/blocks/account-settings-13/content/data-export'
import EmailSync from '@/components/shadcn-studio/blocks/account-settings-13/content/email-sync'
import General from '@/components/shadcn-studio/blocks/account-settings-13/content/general'
import Notifications from '@/components/shadcn-studio/blocks/account-settings-13/content/notifications'
import PipelineDefaults from '@/components/shadcn-studio/blocks/account-settings-13/content/pipeline-defaults'
import Profile from '@/components/shadcn-studio/blocks/account-settings-13/content/profile'
import Security from '@/components/shadcn-studio/blocks/account-settings-13/content/security'
import {
  SettingsInfoCard,
  SettingsInfoRow
} from '@/components/shadcn-studio/blocks/account-settings-13/content/settings-info-card'

type SectionId =
  | 'profile'
  | 'security'
  | 'notifications'
  | 'email-sync'
  | 'general'
  | 'pipeline-defaults'
  | 'data-export'
  | 'api-keys'

type NavItem = { id: SectionId; label: string; icon: ReactNode }

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Personal',
    items: [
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
        id: 'email-sync',
        label: 'Email Sync',
        icon: (
          <IconPlaceholder
            lucide='MailIcon'
            tabler='IconMail'
            hugeicons='MailIcon'
            phosphor='EnvelopeIcon'
            remixicon='RiMailLine'
            className='size-4'
          />
        )
      }
    ]
  },
  {
    title: 'Workspace',
    items: [
      {
        id: 'general',
        label: 'General',
        icon: (
          <IconPlaceholder
            lucide='BuildingIcon'
            tabler='IconBuilding'
            hugeicons='Building02Icon'
            phosphor='BuildingIcon'
            remixicon='RiBuilding4Line'
            className='size-4'
          />
        )
      },
      {
        id: 'pipeline-defaults',
        label: 'Pipeline Defaults',
        icon: (
          <IconPlaceholder
            lucide='GitBranchIcon'
            tabler='IconGitBranch'
            hugeicons='GitBranchIcon'
            phosphor='GitBranchIcon'
            remixicon='RiGitBranchLine'
            className='size-4'
          />
        )
      },
      {
        id: 'data-export',
        label: 'Data & Export',
        icon: (
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download04Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownloadLine'
            className='size-4'
          />
        )
      }
    ]
  },
  {
    title: 'Developers',
    items: [
      {
        id: 'api-keys',
        label: 'API Keys',
        icon: (
          <IconPlaceholder
            lucide='KeyRoundIcon'
            tabler='IconKey'
            hugeicons='Key01Icon'
            phosphor='KeyIcon'
            remixicon='RiKey2Line'
            className='size-4'
          />
        )
      }
    ]
  }
]

const allItems = navGroups.flatMap(group => group.items)

const recentActivity = [
  { label: 'Changed their name', time: '2 hours ago' },
  { label: 'Changed the workspace logo', time: 'Yesterday' },
  { label: 'Enabled two-factor authentication', time: '3 days ago' }
]

const InfoPanel = ({ activeSection }: { activeSection: SectionId }) => {
  if (activeSection === 'profile') {
    return (
      <SettingsInfoCard title='Account'>
        <SettingsInfoRow
          label='Your role'
          icon={
            <IconPlaceholder
              lucide='ShieldCheckIcon'
              tabler='IconShieldCheck'
              hugeicons='ShieldEnergyIcon'
              phosphor='ShieldCheckIcon'
              remixicon='RiShieldCheckLine'
              className='size-3.5 shrink-0 opacity-70'
            />
          }
          value={<Badge variant='secondary'>Admin</Badge>}
        />
        <SettingsInfoRow
          label='Workspace members'
          icon={
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
              className='size-3.5 shrink-0 opacity-70'
            />
          }
          value={14}
        />
      </SettingsInfoCard>
    )
  }

  if (activeSection === 'security') {
    return (
      <>
        <SettingsInfoCard title='Sessions'>
          <SettingsInfoRow
            label='Active sessions'
            icon={
              <IconPlaceholder
                lucide='MonitorIcon'
                tabler='IconDeviceDesktop'
                hugeicons='ComputerIcon'
                phosphor='MonitorIcon'
                remixicon='RiComputerLine'
                className='size-3.5 shrink-0 opacity-70'
              />
            }
            value={2}
          />
        </SettingsInfoCard>

        <SettingsInfoCard title='Recent security activity'>
          {recentActivity.map(event => (
            <SettingsInfoRow
              key={event.label}
              label={event.label}
              icon={
                <IconPlaceholder
                  lucide='HistoryIcon'
                  tabler='IconHistory'
                  hugeicons='Clock01Icon'
                  phosphor='ClockCounterClockwiseIcon'
                  remixicon='RiHistoryLine'
                  className='size-3.5 shrink-0 opacity-70'
                />
              }
              value={<span className='text-muted-foreground text-xs font-normal'>{event.time}</span>}
            />
          ))}
        </SettingsInfoCard>
      </>
    )
  }

  if (activeSection === 'general' || activeSection === 'pipeline-defaults' || activeSection === 'data-export') {
    return (
      <SettingsInfoCard title='This workspace'>
        <SettingsInfoRow label='Companies' value={128} />
        <SettingsInfoRow label='People' value={342} />
        <SettingsInfoRow label='Opportunities' value={76} />
        <SettingsInfoRow label='Members' value={14} />
      </SettingsInfoCard>
    )
  }

  return null
}

const AccountSettings = () => {
  const [activeSection, setActiveSection] = useState<SectionId>('profile')

  const showInfo = activeSection !== 'notifications' && activeSection !== 'email-sync' && activeSection !== 'api-keys'

  return (
    <section className='py-3'>
      <div className='mx-auto max-w-7xl'>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold'>Settings</h1>
          <p className='text-muted-foreground text-sm'>Manage your personal preferences and workspace settings.</p>
        </div>

        <div className='flex flex-col gap-6 lg:flex-row lg:items-start'>
          <nav className='hidden w-56 shrink-0 flex-col gap-5 lg:flex'>
            {navGroups.map(group => (
              <div key={group.title} className='flex flex-col gap-1'>
                <p className='text-muted-foreground px-2 pb-1 text-xs font-medium tracking-wide uppercase'>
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

          <div className='lg:hidden'>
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
              <SelectContent className='w-(--anchor-width)'>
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

          <div
            className={cn(
              'min-w-0 flex-1',
              showInfo && 'xl:grid xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start xl:gap-8'
            )}
          >
            <div className='flex min-w-0 flex-col gap-6'>
              {activeSection === 'profile' && <Profile />}
              {activeSection === 'security' && <Security />}
              {activeSection === 'notifications' && <Notifications />}
              {activeSection === 'email-sync' && <EmailSync />}
              {activeSection === 'general' && <General />}
              {activeSection === 'pipeline-defaults' && <PipelineDefaults />}
              {activeSection === 'data-export' && <DataExport />}
              {activeSection === 'api-keys' && <ApiKeys />}
            </div>

            {showInfo && (
              <aside className='mt-6 flex flex-col gap-6 xl:sticky xl:top-6 xl:mt-0'>
                <InfoPanel activeSection={activeSection} />
              </aside>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountSettings
