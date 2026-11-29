'use client'

import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const WorkspaceDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('*:data-[slot=dialog-close]:hidden sm:max-w-115', className)}>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-2.png'
          alt='connect-workspace'
          className='rounded-md'
        />
        <DialogHeader className='text-left'>
          <DialogTitle className='text-lg leading-7 font-semibold lg:text-2xl'>Connect Workspace</DialogTitle>
          <DialogDescription className='text-base'>
            Send a connection request to another workspace to share content, sessions, and community spaces.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-2'>
          <Label htmlFor='url-input'>Workspace URL</Label>
          <Input
            id='url-input'
            type='text'
            placeholder='Workspace URL'
            defaultValue='github.shadcnstudio.com'
            className='input-lg'
          />
        </div>

        <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
          <Button variant='outline' size='lg' className='sm:flex-1'>
            Cancel
          </Button>
          <Button size='lg' className='sm:flex-1'>
            Send request
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default WorkspaceDialog
