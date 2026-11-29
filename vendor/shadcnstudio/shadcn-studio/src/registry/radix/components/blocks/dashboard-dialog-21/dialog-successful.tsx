'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/registry/radix/ui/dialog'

import { cn } from '@/registry/radix/lib/utils'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const SuccessfulDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader className='items-center gap-4'>
          <Avatar className='size-15 border border-green-600 bg-green-600/10 p-2 dark:border-green-400 dark:bg-green-400/10'>
            <AvatarFallback className='bg-transparent'>
              <div className='flex items-center justify-center'>
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-7 text-green-600 dark:text-green-400'
                />
              </div>
            </AvatarFallback>
          </Avatar>
          <div className='space-y-3.5 text-center'>
            <DialogTitle className='text-lg leading-7 font-semibold'>Payment Successful</DialogTitle>
            <DialogDescription className='max-w-sm'>
              Your payment was successful 🎉 A confirmation email with your purchase details will be sent to you
              shortly.
            </DialogDescription>
          </div>
        </DialogHeader>

        <p className='text-center text-base font-medium'>Thank you for joining our community!</p>

        <div className='flex flex-row justify-center'>
          <DialogClose asChild>
            <Button size='lg'>Go to Dashboard</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default SuccessfulDialog
