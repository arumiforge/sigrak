import type { ReactElement, ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

import { cn } from '@/lib/utils'

type ConnectedAccount = {
  id: string
  name: string
  description: string
  logo: string
  darkLogo?: string
  enabled: boolean
}

type SocialAccount = { id: string; icon: ReactElement; label: string; handle: string; connected: boolean }

type Props = {
  connectedAccounts: ConnectedAccount[]
  socialAccounts: SocialAccount[]
  className?: string
}

const AccountsCard = ({
  title,
  description,
  children
}: {
  title: string
  description: string
  children: ReactNode
}) => (
  <Card className='flex-1 gap-0 py-0'>
    <CardHeader className='border-b px-6 py-4!'>
      <CardTitle className='text-base'>{title}</CardTitle>
      <p className='text-muted-foreground text-sm'>{description}</p>
    </CardHeader>
    <CardContent className='px-0 pb-0'>
      <div className='divide-y'>{children}</div>
    </CardContent>
  </Card>
)

const ConnectionsAndSocialAccountsCard = ({ connectedAccounts, socialAccounts, className }: Props) => {
  return (
    <div className={cn('mx-auto flex max-w-4xl flex-col gap-6 md:flex-row', className)}>
      <AccountsCard title='Connected Accounts' description='Display content from your connected accounts on your site'>
        {connectedAccounts.map(account => (
          <div key={account.id} className='flex flex-wrap items-center justify-between gap-4 px-6 py-4'>
            <div className='flex min-w-0 flex-1 items-center gap-4'>
              <Avatar className='after:border-0'>
                <AvatarFallback className='bg-muted rounded-lg'>
                  {account.darkLogo ? (
                    <>
                      <img src={account.logo} alt={account.name} className='size-6 object-contain dark:hidden' />
                      <img
                        src={account.darkLogo}
                        alt={account.name}
                        className='hidden size-6 object-contain dark:block'
                      />
                    </>
                  ) : (
                    <img src={account.logo} alt={account.name} className='size-6 object-contain' />
                  )}
                </AvatarFallback>
              </Avatar>
              <div className='min-w-0'>
                <p className='font-medium'>{account.name}</p>
                <p className='text-muted-foreground text-sm'>{account.description}</p>
              </div>
            </div>
            <Switch defaultChecked={account.enabled} aria-label={`Toggle ${account.name}`} />
          </div>
        ))}
      </AccountsCard>

      <AccountsCard title='Social Accounts' description='Display content from social accounts on your site'>
        {socialAccounts.map(account => (
          <div key={account.id} className='flex flex-wrap items-center justify-between gap-4 px-6 py-4'>
            <div className='flex min-w-0 flex-1 items-center gap-4'>
              <div className='bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-lg [&>svg]:size-5'>
                {account.icon}
              </div>
              <div className='min-w-0'>
                <p className='font-medium'>{account.label}</p>
                {account.connected ? (
                  <p className='text-primary text-sm'>{account.handle}</p>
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
                account.connected
                  ? 'bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
              aria-label={account.connected ? `Disconnect ${account.label}` : `Connect ${account.label}`}
            >
              {account.connected ? (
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
        ))}
      </AccountsCard>
    </div>
  )
}

export default ConnectionsAndSocialAccountsCard
