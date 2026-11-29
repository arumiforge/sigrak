import { Button } from '@/components/ui/button'

import PreferencesDialog from '@/components/shadcn-studio/blocks/dashboard-dialog-37/dashboard-dialog-37'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <PreferencesDialog
        defaultOpen
        trigger={
          <Button variant='outline'>
            <span>Preferences</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
