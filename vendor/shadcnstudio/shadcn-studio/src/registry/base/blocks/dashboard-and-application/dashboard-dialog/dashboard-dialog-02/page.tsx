import { Button } from '@/registry/base/ui/button'

import ConfirmationDialog from '@/registry/base/components/blocks/dashboard-dialog-02/dialog-confirmation'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <ConfirmationDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Join</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
