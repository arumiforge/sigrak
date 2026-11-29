'use client'

import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { cn } from '@/lib/utils'

const TEAMS = [
  { value: 'none', label: 'Select teams...' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'design', label: 'Design' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' }
]

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const InviteMemberDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [email, setEmail] = useState('')
  const [selectedTeam, setSelectedTeam] = useState('none')

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setEmail('')
      setSelectedTeam('none')
    }

    setOpen(isOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('sm:max-w-md [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader>
          <div className='flex items-center gap-2.5'>
            <Avatar className='rounded-full border bg-transparent'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png' className='rounded-full' />
              <AvatarFallback>SS</AvatarFallback>
            </Avatar>
            <DialogTitle>Invite to your workspace</DialogTitle>
          </div>
        </DialogHeader>

        <div className='flex flex-col gap-4 py-1'>
          <div className='space-y-1.5'>
            <Label className='text-sm font-medium'>Email</Label>
            <Input
              placeholder='email@adsprite.com, email2@adsprite.com...'
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className='space-y-1.5'>
            <p className='text-sm font-medium'>
              Add to team <span className='text-muted-foreground font-normal'>(optional)</span>
            </p>
            <Select value={selectedTeam} onValueChange={v => setSelectedTeam(v ?? 'none')}>
              <SelectTrigger className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {TEAMS.map(team => (
                    <SelectItem key={team.value} value={team.value}>
                      {team.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant='ghost'>Cancel</Button>
          </DialogClose>
          <Button>Send invites</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default InviteMemberDialog
