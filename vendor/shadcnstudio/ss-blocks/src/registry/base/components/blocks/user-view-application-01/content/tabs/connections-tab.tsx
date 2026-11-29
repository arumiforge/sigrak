'use client'

// React Imports
import { useState, type ComponentType, type SVGAttributes } from 'react'

// Type Imports
import type {
  AppUser,
  SocialPlatform
} from '@/components/shadcn-studio/blocks/user-view-application-01/user-view-application-01'

// Component Imports
import FacebookIcon from '@/assets/svg/facebook-icon'
import GithubIcon from '@/assets/svg/github-icon'
import LinkedinIcon from '@/assets/svg/linkedin-icon'
import TwitterIcon from '@/assets/svg/twitter-icon'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Utils Imports
import { cn } from '@/lib/utils'

type BrandItem = {
  image?: string
  icon?: string
}

type ConnectedIntegration = BrandItem & {
  id: string
  name: string
  description: string
  enabled?: boolean
}

type SocialAccount = BrandItem & {
  platform: SocialPlatform
  label: string
}

const ICONS: Record<string, ComponentType<SVGAttributes<SVGElement>>> = {
  facebook: FacebookIcon,
  twitter: TwitterIcon,
  linkedin: LinkedinIcon,
  github: GithubIcon
}

const CONNECTED_INTEGRATIONS: ConnectedIntegration[] = [
  {
    id: 'google',
    name: 'Google',
    description: 'Calendar and contacts',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
    enabled: true
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Communication',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/slack-icon.png',
    enabled: false
  },
  {
    id: 'github',
    name: 'Github',
    description: 'Manage your Git repository',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-white.png',
    enabled: true
  },
  {
    id: 'mailchimp',
    name: 'Mailchimp',
    description: 'Email marketing service',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/mailchimp-icon-circle.png',
    enabled: false
  },
  {
    id: 'asana',
    name: 'Asana',
    description: 'Communication',
    image: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/asana-icon-circle.png',
    enabled: false
  }
]

const SOCIAL_ACCOUNTS: SocialAccount[] = [
  { platform: 'facebook', label: 'Facebook', icon: 'facebook' },
  { platform: 'twitter', label: 'Twitter', icon: 'twitter' },
  { platform: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { platform: 'dribbble', label: 'Dribbble' }
]

const BrandAvatar = ({ item, alt }: { item: BrandItem; alt: string }) => {
  const Icon = item.icon ? ICONS[item.icon] : null

  return (
    <Avatar className='size-10 rounded-lg after:rounded-lg'>
      {item.image ? <AvatarImage src={item.image} alt={alt} className='rounded-lg object-contain p-1.5' /> : null}
      <AvatarFallback className='rounded-lg'>
        {Icon ? (
          <Icon className='size-5' />
        ) : (
          <IconPlaceholder
            lucide='PaletteIcon'
            tabler='IconPalette'
            hugeicons='PaintBoardIcon'
            phosphor='PaletteIcon'
            remixicon='RiPaletteLine'
            className='size-5'
          />
        )}
      </AvatarFallback>
    </Avatar>
  )
}

const getSocialHandle = (url: string): string => {
  const handle = url.replace(/\/$/, '').split('/').pop() ?? url

  return handle.startsWith('@') ? handle : `@${handle}`
}

type ConnectionsTabProps = {
  user: AppUser
}

const ConnectionsTab = ({ user }: ConnectionsTabProps) => {
  const [integrationToggles, setIntegrationToggles] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CONNECTED_INTEGRATIONS.map(integration => [integration.id, integration.enabled ?? false]))
  )

  const socialLinks = user.socialLinks ?? []

  return (
    <div className='space-y-6'>
      <Card className='gap-0 py-0'>
        <CardHeader className='border-b px-6 py-4!'>
          <CardTitle className='text-base'>Connected Accounts</CardTitle>
          <p className='text-muted-foreground text-sm'>Display content from your connected accounts on your site</p>
        </CardHeader>
        <CardContent className='px-0 pb-0'>
          <div className='divide-y'>
            {CONNECTED_INTEGRATIONS.map(integration => (
              <div key={integration.id} className='flex flex-wrap items-center justify-between gap-4 px-6 py-4'>
                <div className='flex min-w-0 flex-1 items-center gap-4'>
                  <BrandAvatar item={integration} alt={integration.name} />
                  <div className='min-w-0'>
                    <p className='font-medium'>{integration.name}</p>
                    <p className='text-muted-foreground text-sm'>{integration.description}</p>
                  </div>
                </div>
                <Switch
                  checked={integrationToggles[integration.id] ?? false}
                  onCheckedChange={value => setIntegrationToggles(prev => ({ ...prev, [integration.id]: value }))}
                  aria-label={`Toggle ${integration.name}`}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className='gap-0 py-0'>
        <CardHeader className='border-b px-6 py-4!'>
          <CardTitle className='text-base'>Social Accounts</CardTitle>
          <p className='text-muted-foreground text-sm'>Display content from social accounts on your site</p>
        </CardHeader>
        <CardContent className='px-0 pb-0'>
          <div className='divide-y'>
            {SOCIAL_ACCOUNTS.map(account => {
              const linkedAccount = socialLinks.find(link => link.platform === account.platform)
              const isConnected = Boolean(linkedAccount)

              return (
                <div key={account.platform} className='flex flex-wrap items-center justify-between gap-4 px-6 py-4'>
                  <div className='flex min-w-0 flex-1 items-center gap-4'>
                    <BrandAvatar item={account} alt={account.label} />
                    <div className='min-w-0'>
                      <p className='font-medium'>{account.label}</p>
                      {isConnected && linkedAccount ? (
                        <a
                          href={linkedAccount.url}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='text-primary text-sm hover:underline'
                        >
                          {getSocialHandle(linkedAccount.url)}
                        </a>
                      ) : (
                        <p className='text-muted-foreground text-sm'>Not Connected</p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant='ghost'
                    size='icon'
                    className={cn(
                      'size-9 shrink-0 rounded-lg',
                      isConnected
                        ? 'bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                    aria-label={isConnected ? `Disconnect ${account.label}` : `Connect ${account.label}`}
                  >
                    {isConnected ? (
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                        className='size-4.5'
                      />
                    ) : (
                      <IconPlaceholder
                        lucide='LinkIcon'
                        tabler='IconLink'
                        hugeicons='Link01Icon'
                        phosphor='LinkIcon'
                        remixicon='RiLinksLine'
                        className='size-4.5'
                      />
                    )}
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ConnectionsTab
