import { Button } from '@/components/ui/button'

import RolesPermissionsSheet from '@/components/shadcn-studio/blocks/dashboard-dialog-36/dashboard-dialog-36'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <RolesPermissionsSheet
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Roles &amp; Permissions</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
