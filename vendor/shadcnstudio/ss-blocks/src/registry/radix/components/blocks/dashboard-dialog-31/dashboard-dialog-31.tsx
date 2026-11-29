'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

import { cn } from '@/lib/utils'

type AccessLevel = 'open' | 'closed' | 'secret'

const ACCESS_OPTIONS: { value: AccessLevel; label: string; description: string; icon: ReactNode }[] = [
  {
    value: 'open',
    label: 'Open',
    description: 'All workspace members can join',
    icon: (
      <IconPlaceholder
        lucide='UsersIcon'
        tabler='IconUsers'
        hugeicons='UserMultiple03Icon'
        phosphor='UsersIcon'
        remixicon='RiGroupLine'
        className='size-3.5'
      />
    )
  },
  {
    value: 'closed',
    label: 'Closed',
    description: 'Invite only',
    icon: (
      <IconPlaceholder
        lucide='LockIcon'
        tabler='IconLock'
        hugeicons='SquareLock02Icon'
        phosphor='LockIcon'
        remixicon='RiLockLine'
        className='size-3.5'
      />
    )
  },
  {
    value: 'secret',
    label: 'Secret',
    description: 'Hidden from non-members',
    icon: (
      <IconPlaceholder
        lucide='EyeOffIcon'
        tabler='IconEyeOff'
        hugeicons='ViewOffSlashIcon'
        phosphor='EyeSlashIcon'
        remixicon='RiEyeOffLine'
        className='size-3.5'
      />
    )
  }
]

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const CreateTeamDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [access, setAccess] = useState<AccessLevel>('open')

  const resetForm = () => {
    setName('')
    setIdentifier('')
    setAccess('open')
  }

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) resetForm()
    setOpen(isOpen)
  }

  const handleCreate = () => {
    resetForm()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('sm:max-w-md [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader>
          <DialogTitle className='text-base font-semibold'>Create a new team</DialogTitle>
          <DialogDescription className='sr-only'>
            Set up a new team with a name, identifier, and access level.
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-col gap-5 py-1'>
          <div className='flex gap-3'>
            <div className='flex-1 space-y-1.5'>
              <p className='text-sm font-medium'>Team name</p>
              <Input placeholder='e.g. Engineering, Design…' value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className='w-28 space-y-1.5'>
              <p className='text-sm font-medium'>Identifier</p>
              <Input
                placeholder='ENG'
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                className='font-mono tracking-wider uppercase'
              />
            </div>
          </div>

          <div className='space-y-1.5'>
            <p className='text-sm font-medium'>
              Description <span className='text-muted-foreground font-normal'>(optional)</span>
            </p>
            <Textarea placeholder='What does this team work on?' className='resize-none' rows={3} />
          </div>

          <div className='space-y-2'>
            <p className='text-sm font-medium'>Team access</p>
            <div className='grid grid-cols-1 gap-2 sm:grid-cols-3'>
              {ACCESS_OPTIONS.map(option => {
                const isSelected = access === option.value

                return (
                  <Button
                    key={option.value}
                    type='button'
                    variant='outline'
                    onClick={() => setAccess(option.value)}
                    className={cn(
                      'h-auto flex-col gap-1.5 rounded-lg px-3 py-2.5 text-center text-xs',
                      isSelected
                        ? 'border-primary bg-primary dark:bg-primary dark:border-primary text-primary-foreground hover:bg-primary dark:hover:bg-primary hover:text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent'
                    )}
                  >
                    {option.icon}
                    <span className='font-medium'>{option.label}</span>
                    <span className='text-xs leading-tight text-wrap opacity-70'>{option.description}</span>
                  </Button>
                )
              })}
            </div>
          </div>
        </div>

        <DialogFooter className='gap-2'>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button disabled={!name.trim()} onClick={handleCreate}>
            Create team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CreateTeamDialog
