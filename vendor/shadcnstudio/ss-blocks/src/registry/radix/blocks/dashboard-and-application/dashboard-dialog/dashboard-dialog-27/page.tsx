import { Button } from '@/components/ui/button'

import CheckoutDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-27/dashboard-dialog-27'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <CheckoutDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Confirm Payment</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
