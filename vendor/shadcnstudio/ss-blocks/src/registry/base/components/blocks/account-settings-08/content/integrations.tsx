'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

const apps = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Team messaging and notifications',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/slack-icon.png',
    bgColor: 'bg-green-600/10 dark:bg-green-400/10',
    connected: true
  },
  {
    id: 'google',
    name: 'Google',
    description: 'Sync files and calendar events',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
    bgColor: 'bg-amber-600/10 dark:bg-amber-400/10',
    connected: true
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Connect repositories and issues',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-white.png',
    bgColor: 'bg-muted-foreground/10',
    connected: false
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Send email notifications',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/gmail-icon.png',
    bgColor: 'bg-destructive/10',
    connected: true
  },
  {
    id: 'discord',
    name: 'Discord',
    description: 'Community and team updates',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/discord-icon.png',
    bgColor: 'bg-indigo-600/10 dark:bg-indigo-400/10',
    connected: false
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Automate workflows across apps',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/zapier-icon.png',
    bgColor: 'bg-orange-600/10 dark:bg-orange-400/10',
    connected: false
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Backup and share your files',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png',
    bgColor: 'bg-sky-600/10 dark:bg-sky-400/10',
    connected: true
  },
  {
    id: 'figma',
    name: 'Figma',
    description: 'Import design files and assets',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/figma-icon.png',
    bgColor: 'bg-primary/10',
    connected: false
  }
]

const Integrations = () => {
  const [connected, setConnected] = useState<Record<string, boolean>>(
    Object.fromEntries(apps.map(app => [app.id, app.connected]))
  )

  const toggle = (id: string) => setConnected(prev => ({ ...prev, [id]: !prev[id] }))

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold'>Integrations</h1>
        <p className='text-muted-foreground text-sm'>Connect the apps and services you use every day</p>
      </div>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {apps.map(app => {
          const isConnected = connected[app.id]

          return (
            <Card key={app.id} className='group hover:ring-primary transition-colors'>
              <CardContent className='flex flex-wrap items-center justify-between gap-4'>
                <Avatar size='lg' className='after:border-0'>
                  <AvatarFallback className={cn('rounded-lg', app.bgColor)}>
                    <img src={app.logo} alt={app.name} className='size-6 object-contain' />
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => toggle(app.id)}
                  aria-label={`Toggle connect for ${app.name}`}
                  className={cn(
                    isConnected &&
                      'border-sky-600 text-sky-600! hover:bg-sky-600/10 focus-visible:border-sky-600 focus-visible:ring-sky-600/20 dark:border-sky-400 dark:text-sky-400! dark:hover:bg-sky-400/10 dark:focus-visible:border-sky-400 dark:focus-visible:ring-sky-400/40'
                  )}
                >
                  {isConnected ? (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='LinkIcon'
                      tabler='IconLink'
                      hugeicons='Link01Icon'
                      phosphor='LinkIcon'
                      remixicon='RiLinksLine'
                    />
                  )}
                  {isConnected ? 'Connected' : 'Connect'}
                </Button>
              </CardContent>
              <CardContent>
                <CardTitle className='mb-1.5 font-medium'>{app.name}</CardTitle>
                <CardDescription className='text-sm'>{app.description}</CardDescription>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default Integrations
