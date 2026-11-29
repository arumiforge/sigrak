import { Button } from '@/registry/radix/ui/button'

import SuccessfulDialog from '@/registry/radix/components/blocks/dashboard-dialog-21/dialog-successful'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <SuccessfulDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Payment </span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
