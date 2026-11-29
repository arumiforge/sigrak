'use client'

import { useState, type ReactElement } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/registry/base/ui/avatar'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/registry/base/ui/dialog'
import { Button } from '@/registry/base/ui/button'
import { Checkbox } from '@/registry/base/ui/checkbox'
import { Label } from '@/registry/base/ui/label'

import { cn } from '@/registry/base/lib/utils'

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const ErrorDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} onClick={() => setOpen(true)} />
      <DialogContent className={cn('sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader className='items-center gap-4'>
          <Avatar className='border-destructive bg-destructive/10 dark:border-destructive/10 dark:bg-destructive/10 size-15 border p-2'>
            <AvatarFallback className='bg-transparent'>
              <div className='flex items-center justify-center'>
                <IconPlaceholder
                  lucide='TriangleAlertIcon'
                  tabler='IconAlertTriangle'
                  hugeicons='AlertIcon'
                  phosphor='WarningIcon'
                  remixicon='RiAlertLine'
                  className='text-destructive dark:text-destructive size-7'
                />
              </div>
            </AvatarFallback>
          </Avatar>
          <div className='space-y-3.5 text-center'>
            <DialogTitle className='text-lg leading-7 font-semibold'>
              Are you absolutely sure you want to delete?
            </DialogTitle>
            <DialogDescription className='mx-auto max-w-sm'>
              This action cannot be undone. This will permanently delete your account and remove your data from our
              servers.
              <span className='mt-4 flex items-center justify-center gap-3'>
                <Checkbox id='terms' />
                <Label htmlFor='terms'>Don&apos;t ask again</Label>
              </span>
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className='flex justify-center gap-4 sm:flex-row'>
          <DialogClose render={<Button size='lg' variant='outline' />}>Cancel</DialogClose>
          <DialogClose render={<Button size='lg' variant='destructive' />}>Delete</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ErrorDialog
