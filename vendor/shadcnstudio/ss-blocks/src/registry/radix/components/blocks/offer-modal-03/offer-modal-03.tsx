'use client'

import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type OfferModalProps = {
  trigger?: ReactNode
  defaultOpen?: boolean
}

const OfferModal = ({ defaultOpen = false, trigger }: OfferModalProps) => {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className='**:data-[slot=dialog-close]:bg-card flex flex-col items-center justify-center gap-5 bg-[url(https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/offer-modal/image-3.png)] bg-cover py-16 text-center shadow-lg ring-0 **:data-[slot=dialog-close]:top-5 **:data-[slot=dialog-close]:right-5 **:data-[slot=dialog-close]:flex **:data-[slot=dialog-close]:size-7 **:data-[slot=dialog-close]:items-center **:data-[slot=dialog-close]:justify-center **:data-[slot=dialog-close]:rounded-full sm:h-100 lg:h-120 lg:max-w-3xl **:data-[slot=dialog-close]:**:[svg]:size-4'>
        <DialogTitle className='text-3xl font-semibold text-white'>SIGN UP & GET 40% OFF</DialogTitle>

        <DialogDescription className='max-w-xl text-base text-white'>
          Sign up today for free and be the first to hear of special promotions, new arrivals, designer and offer news.
        </DialogDescription>

        <form onSubmit={e => e.preventDefault()} className='flex w-full max-w-md justify-center gap-1.5'>
          <Input
            type='email'
            placeholder='Your email address'
            className='input-lg dark:text-primary-foreground bg-white!'
          />
          <Button size='lg' className='uppercase'>
            Sign Up
          </Button>
        </form>

        <div className='flex items-center gap-2'>
          <Checkbox id='signup-checkbox' />
          <Label htmlFor='signup-checkbox' className='cursor-pointer font-normal text-white'>
            Don&apos;t show this popup again
          </Label>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default OfferModal
