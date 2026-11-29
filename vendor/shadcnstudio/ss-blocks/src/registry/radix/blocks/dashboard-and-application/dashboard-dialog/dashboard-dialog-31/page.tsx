import { Button } from '@/components/ui/button'

import CreateTeamDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-31/dashboard-dialog-31'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <CreateTeamDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Create Team</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
