import { Button } from '@/components/ui/button'

import InviteMemberDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-30/dashboard-dialog-30'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <InviteMemberDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Invite Member</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
