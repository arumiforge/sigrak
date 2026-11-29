'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'

type ConnectionStatus = 'connected' | 'needs-attention'

type ConnectedInstitution = {
  id: string
  name: string
  logo: string
  accounts: string
  status: ConnectionStatus
  lastSynced: string
  autoSync: boolean
}

const initialInstitutions: ConnectedInstitution[] = [
  {
    id: 'chase',
    name: 'Chase Bank',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
    accounts: 'Checking •••1234 · Savings •••5678',
    status: 'connected',
    lastSynced: 'Last synced 12 minutes ago',
    autoSync: true
  },
  {
    id: 'amex',
    name: 'American Express',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/discord-icon.png',
    accounts: 'Platinum Card •••9012',
    status: 'connected',
    lastSynced: 'Last synced 1 hour ago',
    autoSync: true
  },
  {
    id: 'fidelity',
    name: 'Fidelity Investments',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/dropbox-icon-circle.png',
    accounts: 'Brokerage •••3344',
    status: 'needs-attention',
    lastSynced: 'Not synced since Jul 12',
    autoSync: false
  }
]

const availableInstitutions = ['Wells Fargo', 'Bank of America', 'Robinhood', 'Coinbase']

const CONNECTION_STATUS_STYLES: Record<ConnectionStatus, string> = {
  connected: 'bg-green-600/10 text-green-600 dark:bg-green-400/10 dark:text-green-400',
  'needs-attention': 'bg-amber-600/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400'
}

const CONNECTION_STATUS_LABEL: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  'needs-attention': 'Needs attention'
}

const ConnectInstitutionDialog = () => {
  const [open, setOpen] = useState(false)

  const handleConnect = (name: string) => {
    setOpen(false)
    toast.success(`${name} connected`)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type='button'>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
          />
          Connect Institution
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-100'>
        <DialogHeader>
          <DialogTitle>Connect an institution</DialogTitle>
          <DialogDescription>Securely link a bank, card issuer or brokerage to sync your accounts</DialogDescription>
        </DialogHeader>
        <div className='flex flex-col gap-2'>
          {availableInstitutions.map(name => (
            <button
              key={name}
              type='button'
              onClick={() => handleConnect(name)}
              className='hover:bg-muted flex items-center gap-3 rounded-lg border p-3 text-left text-sm font-medium transition-colors'
            >
              <IconPlaceholder
                lucide='LandmarkIcon'
                tabler='IconBuildingBank'
                hugeicons='LandmarkIcon'
                phosphor='BankIcon'
                remixicon='RiBankLine'
                className='text-muted-foreground size-4'
              />
              {name}
            </button>
          ))}
        </div>
        <div className='flex justify-end'>
          <DialogClose asChild>
            <Button variant='outline'>Close</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const InstitutionRow = ({
  institution,
  onDisconnect,
  onToggleAutoSync
}: {
  institution: ConnectedInstitution
  onDisconnect: (id: string) => void
  onToggleAutoSync: (id: string) => void
}) => {
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false)

  return (
    <div className='flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex min-w-0 items-center gap-3'>
        <Avatar className='size-10 items-center justify-center'>
          <AvatarImage src={institution.logo} alt={institution.name} className='size-6' />
          <AvatarFallback className='bg-transparent'>
            <IconPlaceholder
              lucide='LandmarkIcon'
              tabler='IconBuildingBank'
              hugeicons='LandmarkIcon'
              phosphor='BankIcon'
              remixicon='RiBankLine'
              className='text-foreground size-5'
            />
          </AvatarFallback>
        </Avatar>
        <div className='min-w-0'>
          <div className='mb-1 flex flex-wrap items-center gap-2'>
            <p className='truncate text-sm font-medium'>{institution.name}</p>
            <Badge className={cn('rounded-sm', CONNECTION_STATUS_STYLES[institution.status])}>
              {CONNECTION_STATUS_LABEL[institution.status]}
            </Badge>
          </div>
          <p className='text-muted-foreground truncate text-xs'>{institution.accounts}</p>
          <p className='text-muted-foreground text-xs'>{institution.lastSynced}</p>
        </div>
      </div>

      <div className='flex items-center justify-between gap-4 sm:justify-end'>
        <div className='flex items-center gap-2'>
          <Switch
            id={`account-settings-09-auto-sync-${institution.id}`}
            checked={institution.autoSync}
            onCheckedChange={() => onToggleAutoSync(institution.id)}
            aria-label={`Auto-sync ${institution.name}`}
          />
          <span className='text-muted-foreground text-xs'>Auto-sync</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' aria-label='Institution actions'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='p-1'>
            {institution.status !== 'connected' && (
              <DropdownMenuItem onClick={() => toast.success(`${institution.name} reconnected`)}>
                Reconnect
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant='destructive' onClick={() => setIsDisconnectOpen(true)}>
              Disconnect
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <AlertDialog open={isDisconnectOpen} onOpenChange={setIsDisconnectOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Disconnect {institution.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                This stops syncing account data from this institution. Your existing account records stay intact and you
                can reconnect at any time.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  onDisconnect(institution.id)
                  setIsDisconnectOpen(false)
                }}
              >
                Disconnect
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

const ConnectedAccounts = () => {
  const [institutions, setInstitutions] = useState(initialInstitutions)

  const handleDisconnect = (id: string) => {
    const institution = institutions.find(item => item.id === id)

    setInstitutions(prev => prev.filter(item => item.id !== id))
    if (institution) toast.success(`${institution.name} disconnected`)
  }

  const handleToggleAutoSync = (id: string) =>
    setInstitutions(prev => prev.map(item => (item.id === id ? { ...item, autoSync: !item.autoSync } : item)))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex justify-between gap-2 max-sm:flex-col sm:items-center'>
        <div>
          <h2 className='text-lg font-semibold'>Connected Accounts</h2>
          <p className='text-muted-foreground text-sm'>Institutions linked to your accounts on Finora</p>
        </div>
        <ConnectInstitutionDialog />
      </div>

      <div className='flex flex-col gap-3'>
        {institutions.map(institution => (
          <InstitutionRow
            key={institution.id}
            institution={institution}
            onDisconnect={handleDisconnect}
            onToggleAutoSync={handleToggleAutoSync}
          />
        ))}
      </div>
    </div>
  )
}

export default ConnectedAccounts
