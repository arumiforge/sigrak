'use client'

import { useState, type ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const DeactivateDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5', className)}>
        <DialogHeader>
          <DialogTitle className='text-lg leading-none font-semibold'>Deactivate Two-Step Authentication</DialogTitle>
          <DialogDescription>
            Enter your password to deactivate the two-step authentication login. Make sure to have your smartphone
            ready.
          </DialogDescription>
        </DialogHeader>
        <div className='grid gap-4'>
          <div className='grid gap-3'>
            <Label htmlFor='email'>Name</Label>
            <Input
              id='email'
              type='email'
              placeholder='Email address'
              defaultValue='example@xyz.com'
              className='read-only:bg-muted'
              readOnly
            />
          </div>
          <div className='grid gap-3'>
            <Label htmlFor='password'>Password</Label>
            <div className='relative'>
              <Input id='password' type={isVisible ? 'text' : 'password'} placeholder='Password' className='pr-9' />
              <Button
                variant='ghost'
                size='icon'
                onClick={() => setIsVisible(prevState => !prevState)}
                className='text-muted-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 rounded-l-none hover:bg-transparent'
              >
                {isVisible ? (
                  <IconPlaceholder
                    lucide='EyeOffIcon'
                    tabler='IconEyeOff'
                    hugeicons='ViewOffSlashIcon'
                    phosphor='EyeSlashIcon'
                    remixicon='RiEyeOffLine'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='EyeIcon'
                    tabler='IconEye'
                    hugeicons='ViewIcon'
                    phosphor='EyeIcon'
                    remixicon='RiEyeLine'
                  />
                )}
                <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
              </Button>
            </div>
          </div>
        </div>
        <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button type='submit'>Save changes</Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default DeactivateDialog
