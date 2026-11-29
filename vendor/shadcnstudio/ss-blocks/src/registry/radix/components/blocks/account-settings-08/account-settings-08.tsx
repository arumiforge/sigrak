'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import Dashboard from '@/components/shadcn-studio/blocks/account-settings-08/content/dashboard'
import Integrations from '@/components/shadcn-studio/blocks/account-settings-08/content/integrations'
import Notifications from '@/components/shadcn-studio/blocks/account-settings-08/content/notifications'
import Profile from '@/components/shadcn-studio/blocks/account-settings-08/content/profile'
import Transactions from '@/components/shadcn-studio/blocks/account-settings-08/content/transactions'

export type ProfileInfo = {
  firstName: string
  lastName: string
  email: string
  avatar: string
}

type SectionId = 'dashboard' | 'profile' | 'integrations' | 'notifications' | 'transactions'

const navItems: { id: SectionId; label: string; icon: ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'My Dashboard',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare01Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiDashboardLine'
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
    id: 'integrations',
    label: 'Integrations',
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
    id: 'transactions',
    label: 'Transactions',
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
        className='size-4'
      />
    )
  }
]

const initialProfile: ProfileInfo = {
  firstName: 'Amelia',
  lastName: 'Carter',
  email: 'amelia.carter@example.com',
  avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png'
}

const AccountSettings = () => {
  const [activeSection, setActiveSection] = useState<SectionId>('dashboard')
  const [profile, setProfile] = useState<ProfileInfo>(initialProfile)

  const fullName = `${profile.firstName} ${profile.lastName}`

  return (
    <section className='py-3'>
      <div className='mx-auto max-w-7xl'>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr] lg:items-start'>
          <div className='flex flex-col gap-6 lg:sticky lg:top-6'>
            <Card className='gap-4 py-5'>
              <CardContent className='flex flex-col items-center gap-1 text-center'>
                <Avatar className='mb-2 size-20'>
                  {profile.avatar && <AvatarImage src={profile.avatar} alt={fullName} />}
                  <AvatarFallback className='text-lg'>
                    {profile.firstName[0]}
                    {profile.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <p className='text-base font-semibold'>{fullName}</p>
                <p className='text-muted-foreground text-sm'>{profile.email}</p>
                <Badge variant='secondary' className='mt-2 gap-1'>
                  <IconPlaceholder
                    lucide='SparklesIcon'
                    tabler='IconSparkles'
                    hugeicons='SparklesIcon'
                    phosphor='SparkleIcon'
                    remixicon='RiSparklingLine'
                    className='size-3'
                  />
                  Pro Plan
                </Badge>
              </CardContent>
              <Separator />
              <CardContent className='flex flex-col gap-1'>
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
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  )
                })}
              </CardContent>
            </Card>

            <Card className='border-primary/20 bg-primary/5 gap-3 py-5'>
              <CardContent className='flex flex-col items-center gap-2 text-center'>
                <div className='bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-full'>
                  <IconPlaceholder
                    lucide='RocketIcon'
                    tabler='IconRocket'
                    hugeicons='RocketIcon'
                    phosphor='RocketLaunchIcon'
                    remixicon='RiRocketLine'
                    className='size-5'
                  />
                </div>
                <p className='font-semibold'>Unlock more with Pro</p>
                <p className='text-muted-foreground text-sm'>
                  Get advanced security, priority support, and unlimited projects.
                </p>
              </CardContent>
              <CardContent>
                <Button className='w-full'>Upgrade Plan</Button>
              </CardContent>
            </Card>
          </div>

          <div className='min-w-0'>
            {activeSection === 'dashboard' && <Dashboard firstName={profile.firstName} onNavigate={setActiveSection} />}
            {activeSection === 'profile' && <Profile profile={profile} onProfileChange={setProfile} />}
            {activeSection === 'integrations' && <Integrations />}
            {activeSection === 'notifications' && <Notifications />}
            {activeSection === 'transactions' && <Transactions />}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AccountSettings
