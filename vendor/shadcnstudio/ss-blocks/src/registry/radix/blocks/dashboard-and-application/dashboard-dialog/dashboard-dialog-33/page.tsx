// Component Imports
import { Button } from '@/components/ui/button'

import AddWorkspaceAppDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-33/dashboard-dialog-33'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <AddWorkspaceAppDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Add App</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
