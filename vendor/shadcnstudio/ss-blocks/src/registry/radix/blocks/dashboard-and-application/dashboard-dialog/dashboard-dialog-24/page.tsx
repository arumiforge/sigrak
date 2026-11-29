import { Button } from '@/components/ui/button'

import WorkspaceDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-24/dialog-create-workspace'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <WorkspaceDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Create Workspace</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
