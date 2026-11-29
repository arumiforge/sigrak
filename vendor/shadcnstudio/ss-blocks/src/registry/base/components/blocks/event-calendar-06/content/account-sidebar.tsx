'use client'

// React Imports
import { useEffect, useRef, useState, type ChangeEvent } from 'react'

// Type Imports
import type { Platform, SocialAccount } from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  ALL_PLATFORMS,
  PLATFORM_LABELS,
  PlatformIcon
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

interface AccountFormSheetProps {
  account: SocialAccount | null
  accounts: SocialAccount[]
  isOpen: boolean
  onClose: () => void
  onSave: (account: SocialAccount) => void
  onDelete: (id: string) => void
}

const NAME_MAX_LENGTH = 40
const HANDLE_MAX_LENGTH = 30

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()

const AccountFormSheet = ({ account, accounts, isOpen, onClose, onSave, onDelete }: AccountFormSheetProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [platforms, setPlatforms] = useState<Platform[]>(['x'])
  const [avatar, setAvatar] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    setName(account?.name ?? '')
    setHandle(account?.handle.replace(/^@+/, '') ?? '')
    setPlatforms(account?.platforms ?? ['x'])
    setAvatar(account?.avatar ?? '')
    setError(null)
  }, [isOpen, account])

  const togglePlatform = (platform: Platform) =>
    setPlatforms(current =>
      current.includes(platform) ? current.filter(item => item !== platform) : [...current, platform]
    )

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Avatar must be an image file')

      return
    }

    if (avatar) URL.revokeObjectURL(avatar)

    setError(null)
    setAvatar(URL.createObjectURL(file))
  }

  const removeAvatar = () => {
    if (avatar) URL.revokeObjectURL(avatar)

    setAvatar('')
  }

  const handleSave = () => {
    const trimmedName = name.trim()
    const normalizedHandle = `@${handle.trim().replace(/^@+/, '')}`

    if (!trimmedName) {
      setError('Name is required')

      return
    }

    if (normalizedHandle === '@') {
      setError('Handle is required')

      return
    }

    if (
      accounts.some(item => item.id !== account?.id && item.handle.toLowerCase() === normalizedHandle.toLowerCase())
    ) {
      setError('An account with this handle already exists')

      return
    }

    if (platforms.length === 0) {
      setError('Select at least one platform')

      return
    }

    onSave({
      id: account?.id ?? Math.random().toString(36).slice(2, 10),
      name: trimmedName,
      handle: normalizedHandle,
      avatar,
      platforms: ALL_PLATFORMS.filter(platform => platforms.includes(platform))
    })
  }

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex flex-col gap-0' style={{ maxWidth: 400 }}>
        <SheetHeader>
          <SheetTitle>{account ? 'Edit Account' : 'Add Account'}</SheetTitle>
          <SheetDescription className='sr-only'>
            {account ? 'View and update this account' : 'Connect a new account to the calendar'}
          </SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-x-hidden overflow-y-auto px-4'>
          {error && <div className='bg-destructive/15 text-destructive mb-4 rounded-md px-3 py-2 text-sm'>{error}</div>}

          <div className='grid gap-4'>
            <div className='flex items-center gap-3'>
              <Avatar size='lg'>
                <AvatarImage src={avatar || undefined} alt={name || 'New account'} />
                <AvatarFallback>{getInitials(name) || '?'}</AvatarFallback>
              </Avatar>
              <div className='min-w-0 flex-1'>
                <p className='line-clamp-2 text-sm font-medium wrap-anywhere'>{name.trim() || 'New account'}</p>
                <p className='text-muted-foreground line-clamp-2 text-xs wrap-anywhere'>
                  {handle.trim() ? `@${handle.trim().replace(/^@+/, '')}` : '@handle'}
                </p>
              </div>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='account-avatar'>Profile photo</Label>
              <input
                ref={fileInputRef}
                id='account-avatar'
                type='file'
                accept='image/*'
                className='sr-only'
                onChange={handleAvatarChange}
              />
              <div className='flex items-center gap-2'>
                <Button type='button' variant='outline' size='sm' onClick={() => fileInputRef.current?.click()}>
                  <IconPlaceholder
                    lucide='UploadIcon'
                    tabler='IconUpload'
                    hugeicons='Upload01Icon'
                    phosphor='UploadSimpleIcon'
                    remixicon='RiUploadLine'
                  />
                  <span>{avatar ? 'Change photo' : 'Upload photo'}</span>
                </Button>
                {avatar && (
                  <Button type='button' variant='ghost' size='sm' onClick={removeAvatar}>
                    Remove
                  </Button>
                )}
              </div>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='account-name'>Name</Label>
              <Textarea
                id='account-name'
                value={name}
                onChange={e => setName(e.target.value.replace(/\n/g, ' '))}
                onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                rows={1}
                maxLength={NAME_MAX_LENGTH}
                placeholder='e.g. Priya Nair'
                className='min-h-9 resize-none wrap-anywhere'
              />
              <p className='text-muted-foreground text-end text-xs tabular-nums'>
                {name.length}/{NAME_MAX_LENGTH}
              </p>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label htmlFor='account-handle'>Handle</Label>
              <Textarea
                id='account-handle'
                value={handle}
                onChange={e => setHandle(e.target.value.replace(/\s/g, ''))}
                onKeyDown={e => e.key === 'Enter' && e.preventDefault()}
                rows={1}
                maxLength={HANDLE_MAX_LENGTH}
                placeholder='@priyanair'
                className='min-h-9 resize-none wrap-anywhere'
              />
              <p className='text-muted-foreground text-end text-xs tabular-nums'>
                {handle.length}/{HANDLE_MAX_LENGTH}
              </p>
            </div>

            <div className='*:not-first:mt-1.5'>
              <Label>Platforms</Label>
              <div className='flex flex-wrap gap-3'>
                {ALL_PLATFORMS.map(platform => (
                  <div key={platform} className='flex items-center gap-2'>
                    <Checkbox
                      id={`account-form-${platform}`}
                      checked={platforms.includes(platform)}
                      onCheckedChange={() => togglePlatform(platform)}
                    />
                    <Label htmlFor={`account-form-${platform}`} aria-label={PLATFORM_LABELS[platform]}>
                      <PlatformIcon platform={platform} className='size-4' />
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <SheetFooter className={cn('flex-row', account ? 'sm:justify-between' : 'justify-end')}>
          {account && (
            <Button variant='destructive' size='icon' onClick={() => onDelete(account.id)} aria-label='Delete account'>
              <IconPlaceholder
                lucide='Trash2Icon'
                tabler='IconTrash'
                hugeicons='Delete02Icon'
                phosphor='TrashIcon'
                remixicon='RiDeleteBinLine'
                className='size-4'
              />
            </Button>
          )}
          <div className='flex gap-2'>
            <Button variant='outline' onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{account ? 'Save Changes' : 'Add Account'}</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

interface AccountSidebarProps {
  accounts: SocialAccount[]
  selectedIds: Set<string>
  postCounts: Map<string, number>
  onToggle: (id: string) => void
  onSelectAll: () => void
  onClear: () => void
  onAddAccount: (account: SocialAccount) => void
  onUpdateAccount: (account: SocialAccount) => void
  onDeleteAccount: (id: string) => void
}

const AccountSidebar = ({
  accounts,
  selectedIds,
  postCounts,
  onToggle,
  onSelectAll,
  onClear,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount
}: AccountSidebarProps) => {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<SocialAccount | null>(null)
  const allSelected = selectedIds.size === accounts.length

  return (
    <div className='flex flex-1 flex-col'>
      <div className='flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3'>
        <div className='flex items-center gap-2'>
          <h3 className='text-sm font-semibold'>Accounts</h3>
          <Badge variant='secondary' className='px-1.5 py-0 text-xs'>
            {selectedIds.size}/{accounts.length}
          </Badge>
        </div>
        <Button variant='ghost' size='xs' onClick={allSelected ? onClear : onSelectAll}>
          {allSelected ? 'Hide all' : 'Show all'}
        </Button>
      </div>

      <ul className='flex-1 space-y-0.5 overflow-y-auto p-2'>
        {accounts.map(account => {
          const count = postCounts.get(account.id) ?? 0
          const inputId = `account-${account.id}`

          return (
            <li key={account.id}>
              <div className='hover:bg-accent flex items-center gap-1 rounded-lg transition-colors'>
                <button
                  type='button'
                  className='focus-visible:ring-ring/50 flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-2 text-left outline-none focus-visible:ring-3'
                  onClick={() => {
                    setEditingAccount(account)
                    setIsFormOpen(true)
                  }}
                  aria-label={`View details for ${account.name}`}
                >
                  <Avatar className='size-9'>
                    <AvatarImage src={account.avatar || undefined} alt={account.name} />
                    <AvatarFallback>{account.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                    <span className='truncate text-sm font-medium'>{account.name}</span>
                    <span className='text-muted-foreground flex items-center gap-1.5'>
                      {account.platforms.map(platform => (
                        <PlatformIcon key={platform} platform={platform} className='size-3' />
                      ))}
                      <span className='truncate text-xs'>{account.handle}</span>
                    </span>
                  </span>
                  {count > 0 && <span className='text-muted-foreground text-xs tabular-nums'>{count}</span>}
                </button>
                <label htmlFor={inputId} className='flex cursor-pointer items-center py-2 pr-3 pl-1'>
                  <Checkbox
                    id={inputId}
                    checked={selectedIds.has(account.id)}
                    onCheckedChange={() => onToggle(account.id)}
                    aria-label={`Show ${account.name} posts`}
                  />
                </label>
              </div>
            </li>
          )
        })}
      </ul>

      <div className='border-t p-3'>
        <Button
          variant='outline'
          className='w-full'
          onClick={() => {
            setEditingAccount(null)
            setIsFormOpen(true)
          }}
        >
          <IconPlaceholder
            lucide='UserPlusIcon'
            tabler='IconUserPlus'
            hugeicons='UserAddIcon'
            phosphor='UserPlusIcon'
            remixicon='RiUserAddLine'
          />
          <span>Add account</span>
        </Button>
      </div>

      <AccountFormSheet
        account={editingAccount}
        accounts={accounts}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={saved => {
          if (editingAccount) onUpdateAccount(saved)
          else onAddAccount(saved)

          setIsFormOpen(false)
        }}
        onDelete={id => {
          onDeleteAccount(id)
          setIsFormOpen(false)
        }}
      />
    </div>
  )
}

export default AccountSidebar
