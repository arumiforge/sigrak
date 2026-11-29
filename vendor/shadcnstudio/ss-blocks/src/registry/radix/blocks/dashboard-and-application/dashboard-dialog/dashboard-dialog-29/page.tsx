import { Button } from '@/components/ui/button'

import AddAddonGroupDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-29/dashboard-dialog-29'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <AddAddonGroupDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Add Addon Group</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
