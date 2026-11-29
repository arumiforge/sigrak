import { Button } from '@/components/ui/button'

import DeactivateDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-23/dialog-deactivate-account'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <DeactivateDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Deactivate</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
