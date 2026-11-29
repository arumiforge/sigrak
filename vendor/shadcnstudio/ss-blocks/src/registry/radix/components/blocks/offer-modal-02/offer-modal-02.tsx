'use client'

import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from '@/components/ui/dialog'

type OfferModalProps = {
  trigger?: ReactNode
  defaultOpen?: boolean
}

const OfferModal = ({ defaultOpen = false, trigger }: OfferModalProps) => {
  const [open, setOpen] = useState(defaultOpen)

  const couponCode = 'Special50%'
  const [copied, setCopied] = useState<boolean>(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(couponCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className='**:data-[slot=dialog-close]:bg-card flex justify-center overflow-hidden p-0 shadow-lg ring-0 **:data-[slot=dialog-close]:top-5 **:data-[slot=dialog-close]:right-5 **:data-[slot=dialog-close]:flex **:data-[slot=dialog-close]:size-7 **:data-[slot=dialog-close]:items-center **:data-[slot=dialog-close]:justify-center **:data-[slot=dialog-close]:rounded-full sm:max-w-150 **:data-[slot=dialog-close]:**:[svg]:size-4'>
        <div className='relative flex flex-col'>
          {/* Image section */}
          <div className='max-h-66 w-full'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/offer-modal/image-2.png'
              alt='Special Offer'
              className='max-h-66 w-full object-cover'
            />
          </div>

          {/* Content section */}
          <div className='flex flex-col items-center justify-center space-x-4 px-4 py-6 text-center sm:space-y-6'>
            <DialogTitle className='mb-2 text-2xl font-semibold sm:text-3xl'>Special Offer</DialogTitle>
            <DialogDescription className='text-muted-foreground max-w-100 text-base'>
              Before you leave, grab the offer! Enter this coupon code at checkout to get 50% off.
            </DialogDescription>

            <div className='flex gap-2 max-sm:flex-col sm:gap-5'>
              <Button
                variant='outline'
                size='lg'
                className='rounded-md border-2 border-dashed text-base font-medium tracking-widest uppercase shadow-none hover:bg-transparent'
              >
                {couponCode}
              </Button>
              <Button type='button' size='lg' onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy Code'}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default OfferModal
