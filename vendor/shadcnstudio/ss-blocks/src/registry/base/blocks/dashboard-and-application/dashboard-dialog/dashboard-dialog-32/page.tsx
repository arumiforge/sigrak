import { Button } from '@/components/ui/button'

import AddonDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-32/dashboard-dialog-32'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <AddonDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Customize Item</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
