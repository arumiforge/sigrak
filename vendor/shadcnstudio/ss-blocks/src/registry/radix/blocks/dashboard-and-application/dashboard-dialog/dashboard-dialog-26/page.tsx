import { Button } from '@/components/ui/button'

import ShareCollaborateDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-26/dialog-share-collaborate'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <ShareCollaborateDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Share & Collaborate</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
